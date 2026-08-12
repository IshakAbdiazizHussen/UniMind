from __future__ import annotations

import json
import time
from dataclasses import dataclass
from typing import Protocol

import google.generativeai as genai
from openai import OpenAI

from config import Settings


@dataclass
class ProviderResult:
    topics: list[str]
    token_usage: int
    model_used: str


class VideoTopicProvider(Protocol):
    def extract_topics(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult: ...


def is_quota_error(exc: Exception) -> bool:
    message = str(exc).lower()
    return "quota" in message or "resourceexhausted" in message or "429" in message


def local_fallback_topics(text: str) -> list[str]:
    compact = " ".join(text.split())
    if not compact:
        return ["chapter overview"]

    tokens = [word.strip(".,:;()[]{}").lower() for word in compact.split()]
    stopwords = {
        "the", "and", "that", "with", "from", "this", "these", "those", "about",
        "into", "their", "there", "chapter", "summary", "topic", "overview",
    }
    scored: dict[str, int] = {}
    for token in tokens:
        if len(token) < 5 or not token.isalpha() or token in stopwords:
            continue
        scored[token] = scored.get(token, 0) + 1

    topics = [f"{term} explained" for term, _ in sorted(scored.items(), key=lambda item: item[1], reverse=True)[:5]]
    return topics or ["chapter concept explained"]


class OpenAIVideoTopicProvider:
    def __init__(self, api_key: str, model_name: str) -> None:
        self.client = OpenAI(api_key=api_key)
        self.model_name = model_name

    def extract_topics(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult:
        completion = self.client.chat.completions.create(
            model=self.model_name,
            temperature=0,
            timeout=timeout_sec,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "video_topics_schema",
                    "strict": True,
                    "schema": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "topics": {
                                "type": "array",
                                "items": {"type": "string"},
                                "minItems": 3,
                                "maxItems": 5,
                            }
                        },
                        "required": ["topics"],
                    },
                },
            },
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Empty model response")
        payload = json.loads(content)
        topics = [item.strip() for item in payload.get("topics", []) if isinstance(item, str) and item.strip()]
        usage = completion.usage.total_tokens if completion.usage and completion.usage.total_tokens else 0
        if not topics:
            raise ValueError("Video topic extraction returned no topics")
        return ProviderResult(topics=topics[:5], token_usage=usage, model_used=self.model_name)


class GeminiVideoTopicProvider:
    def __init__(self, api_key: str, model_name: str) -> None:
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(model_name)
        self.model_name = model_name

    def extract_topics(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult:
        response = self.model.generate_content(
            f"{system_prompt}\n\n{user_prompt}\n\nReturn only JSON with a topics array.",
            generation_config=genai.GenerationConfig(
                temperature=0,
                response_mime_type="application/json",
            ),
            request_options={"timeout": timeout_sec},
        )
        content = response.text if response.text else ""
        if not content.strip():
            raise ValueError("Empty model response")
        payload = json.loads(content)
        topics = [item.strip() for item in payload.get("topics", []) if isinstance(item, str) and item.strip()]
        usage = getattr(response, "usage_metadata", None)
        total_tokens = getattr(usage, "total_token_count", 0) if usage else 0
        if not topics:
            raise ValueError("Video topic extraction returned no topics")
        return ProviderResult(topics=topics[:5], token_usage=total_tokens, model_used=self.model_name)


def build_video_topic_provider(settings: Settings) -> VideoTopicProvider:
    provider_name = settings.summary_provider
    model_name = settings.summary_model_name
    if provider_name == "gemini":
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")
        return GeminiVideoTopicProvider(api_key=settings.gemini_api_key, model_name=model_name)
    if provider_name == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is not configured")
        return OpenAIVideoTopicProvider(api_key=settings.openai_api_key, model_name=model_name)
    raise ValueError(f"Unsupported SUMMARY_PROVIDER for video topics: {provider_name}")


def extract_video_topics(
    text: str,
    *,
    provider: VideoTopicProvider,
    timeout_sec: float,
) -> ProviderResult:
    if not text.strip():
        raise ValueError("Text must not be empty")

    system_prompt = (
        "You extract concise educational search topics from academic chapter material. "
        "Return only strict JSON."
    )
    user_prompt = (
        "From this chapter material, extract 3 to 5 concise learning topics suitable for educational YouTube search.\n"
        "Requirements:\n"
        "- Each topic should be a short query phrase\n"
        "- Focus on core concepts students would search for\n"
        "- Avoid generic terms like chapter overview unless necessary\n"
        "- Prefer explanatory phrasing suitable for learning videos\n\n"
        f"Chapter material:\n{text}"
    )
    return provider.extract_topics(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        timeout_sec=timeout_sec,
    )


def extract_video_topics_result(
    text: str,
    *,
    provider: VideoTopicProvider,
    timeout_sec: float,
) -> tuple[list[str], str, int, int]:
    started_at = time.perf_counter()
    result = extract_video_topics(text, provider=provider, timeout_sec=timeout_sec)
    generation_ms = int((time.perf_counter() - started_at) * 1000)
    return result.topics, result.model_used, result.token_usage, generation_ms
