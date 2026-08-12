from __future__ import annotations

import json
import re
import time
from dataclasses import dataclass
from typing import Any, Protocol

import google.generativeai as genai
import tiktoken
from openai import OpenAI
from pydantic import ValidationError

from config import Settings
from schemas.summary_response import SummaryPayload


SUMMARY_JSON_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "overview": {"type": "string"},
        "key_concepts": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "term": {"type": "string"},
                    "explanation": {"type": "string"},
                },
                "required": ["term", "explanation"],
            },
        },
        "important_points": {
            "type": "array",
            "items": {"type": "string"},
        },
        "definitions": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "term": {"type": "string"},
                    "definition": {"type": "string"},
                },
                "required": ["term", "definition"],
            },
        },
    },
    "required": ["overview", "key_concepts", "important_points", "definitions"],
}


@dataclass
class SummaryGenerationResult:
    summary: SummaryPayload
    model_used: str
    token_usage: int
    generation_ms: int


def is_quota_error(exc: Exception) -> bool:
    message = str(exc).lower()
    return "quota" in message or "resourceexhausted" in message or "429" in message


def local_fallback_summary(text: str) -> SummaryPayload:
    normalized_lines = [line.strip() for line in text.splitlines() if line.strip()]
    normalized_text = " ".join(normalized_lines)
    all_sentences = [part.strip() for part in re.split(r"[.!?]", normalized_text) if part.strip()]
    sentences = [s for s in all_sentences if _is_usable_summary_sentence(s)]

    overview = ". ".join(sentences[:2]).strip()
    if overview and not overview.endswith("."):
        overview += "."
    if not overview:
        overview = "Summary generation is temporarily unavailable due to provider quota. Please retry."

    words = [w.strip(" ,;:()[]{}\"'").lower() for w in normalized_text.split()]
    freq: dict[str, int] = {}
    for word in words:
        if len(word) < 5 or not word.isalpha() or word in _FALLBACK_STOPWORDS:
            continue
        freq[word] = freq.get(word, 0) + 1
    top_terms = [term for term, _ in sorted(freq.items(), key=lambda item: item[1], reverse=True)[:4]]

    key_concepts = [
        {"term": term.title(), "explanation": "Core chapter concept extracted from canonical content."}
        for term in top_terms
    ]
    important_points = [s if s.endswith(".") else f"{s}." for s in sentences[:5]]
    if not important_points:
        important_points = ["Unable to extract stable points while provider quota is exceeded."]
    definitions = [
        {"term": term.title(), "definition": "Important term to review for chapter understanding."}
        for term in top_terms[:3]
    ]

    return SummaryPayload(
        overview=overview,
        key_concepts=key_concepts,
        important_points=important_points,
        definitions=definitions,
    )


_FALLBACK_STOPWORDS = {
    "chapter",
    "content",
    "slides",
    "summary",
    "revision",
    "exactly",
    "organize",
    "organized",
    "quiz",
}


def _is_usable_summary_sentence(text: str) -> bool:
    lower = text.lower().strip()
    if len(lower) < 20 or len(lower) > 320:
        return False
    if ">" in lower or "--" in lower:
        return False
    if _digit_ratio(lower) > 0.18:
        return False
    if re.fullmatch(r"[\d\W_]+", lower):
        return False
    if lower in {"1", "2", "3", "4", "5"}:
        return False
    noise_markers = [
        "thanks for sharing",
        "exam-ready",
        "final revision",
        "quiz ready",
        "write exactly in exam",
        "revise fast for the quiz",
        "slide",
        "page",
    ]
    return not any(marker in lower for marker in noise_markers)


def _digit_ratio(text: str) -> float:
    if not text:
        return 0.0
    digits = sum(1 for char in text if char.isdigit())
    return digits / max(1, len(text))


@dataclass
class ProviderResult:
    payload: SummaryPayload
    token_usage: int
    model_used: str


class SummaryProvider(Protocol):
    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult: ...


class OpenAISummaryProvider:
    def __init__(self, api_key: str, model_name: str) -> None:
        self.client = OpenAI(api_key=api_key)
        self.model_name = model_name

    def generate_structured(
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
                    "name": "summary_schema",
                    "strict": True,
                    "schema": SUMMARY_JSON_SCHEMA,
                },
            },
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Empty model response")
        payload = SummaryPayload.model_validate(json.loads(content))
        usage = completion.usage.total_tokens if completion.usage and completion.usage.total_tokens else 0
        return ProviderResult(payload=payload, token_usage=usage, model_used=self.model_name)


class GeminiSummaryProvider:
    def __init__(self, api_key: str, model_name: str) -> None:
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(model_name)
        self.model_name = model_name

    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult:
        prompt = (
            f"{system_prompt}\n\n"
            f"{user_prompt}\n\n"
            "Return ONLY valid JSON. No markdown. No explanation. "
            "No code fences.\n"
            "JSON must match this schema exactly:\n"
            f"{json.dumps(SUMMARY_JSON_SCHEMA)}"
        )
        last_error: Exception | None = None
        for _ in range(2):
            response = self.model.generate_content(
                prompt,
                generation_config=genai.GenerationConfig(
                    temperature=0,
                    response_mime_type="application/json",
                ),
                request_options={"timeout": timeout_sec},
            )
            content = response.text if response.text else ""
            if not content.strip():
                raise ValueError("Empty model response")
            try:
                payload = SummaryPayload.model_validate(json.loads(_clean_json_text(content)))
                usage = getattr(response, "usage_metadata", None)
                total_tokens = getattr(usage, "total_token_count", 0) if usage else 0
                return ProviderResult(payload=payload, token_usage=total_tokens, model_used=self.model_name)
            except (ValidationError, json.JSONDecodeError) as exc:
                last_error = exc
                continue

        if last_error is not None:
            raise last_error
        raise ValueError("Gemini summary parsing failed")


def build_summary_provider(settings: Settings) -> SummaryProvider:
    if settings.summary_provider == "gemini":
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")
        return GeminiSummaryProvider(
            api_key=settings.gemini_api_key,
            model_name=settings.summary_model_name,
        )

    if settings.summary_provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is not configured")
        return OpenAISummaryProvider(
            api_key=settings.openai_api_key,
            model_name=settings.summary_model_name,
        )

    raise ValueError(f"Unsupported SUMMARY_PROVIDER: {settings.summary_provider}")


def token_count(text: str) -> int:
    encoding = tiktoken.get_encoding("cl100k_base")
    return len(encoding.encode(text))


def split_for_map_reduce(text: str, max_tokens: int) -> list[str]:
    words = text.split()
    if not words:
        return []

    encoding = tiktoken.get_encoding("cl100k_base")
    chunks: list[str] = []
    current_words: list[str] = []
    current_tokens = 0

    for word in words:
        token_source = word if not current_words else f" {word}"
        next_tokens = len(encoding.encode(token_source))
        if current_words and current_tokens + next_tokens > max_tokens:
            chunks.append(" ".join(current_words).strip())
            current_words = [word]
            current_tokens = len(encoding.encode(word))
            continue

        current_words.append(word)
        current_tokens += next_tokens

    if current_words:
        chunks.append(" ".join(current_words).strip())

    return chunks


def _clean_json_text(raw: str) -> str:
    clean = raw.strip()
    if clean.startswith("```"):
        parts = clean.split("```")
        if len(parts) >= 2:
            clean = parts[1]
        clean = clean.replace("json", "", 1).strip()
    return clean.strip()


def _single_pass_prompt(text: str) -> tuple[str, str]:
    system = (
        "You are an academic summarization engine. "
        "Return ONLY valid JSON. No markdown. No explanation. "
        "Return only strict JSON matching the schema. "
        "Do not include conversational, instructional, or meta phrases."
    )
    user = (
        "Summarize the chapter text for higher-education study.\n"
        "Focus on key concepts, important points, definitions, and relationships.\n"
        "Avoid repetition and preserve technical terms.\n\n"
        "Ignore any non-academic boilerplate, slide navigation text, "
        "or assistant-style phrases.\n\n"
        f"Chapter text:\n{text}"
    )
    return system, user


def _map_prompt(section_text: str) -> tuple[str, str]:
    system = (
        "You summarize one section of a chapter. "
        "Return ONLY valid JSON. No markdown. No explanation. "
        "Return strict JSON matching the schema. "
        "Do not include conversational, assistant, or formatting artifacts."
    )
    user = (
        "Summarize this section focusing on:\n"
        "- Key concepts\n"
        "- Definitions\n"
        "- Important relationships\n"
        "- Technical explanations\n\n"
        "Ignore meta text and boilerplate.\n\n"
        f"Section text:\n{section_text}"
    )
    return system, user


def _reduce_prompt(intermediate_summaries: list[SummaryPayload]) -> tuple[str, str]:
    system = (
        "You merge section summaries into one coherent academic chapter summary. "
        "Return ONLY valid JSON. No markdown. No explanation. "
        "Return strict JSON matching the schema."
    )
    user = (
        "Given these structured section summaries, produce one unified non-redundant summary.\n"
        "Requirements:\n"
        "- Remove repetition\n"
        "- Merge overlapping ideas\n"
        "- Preserve terminology consistency\n"
        "- Organize logically\n\n"
        "- Merge without expanding text length\n"
        "- Keep concise and information-dense\n\n"
        f"Section summaries JSON:\n{json.dumps([s.model_dump() for s in intermediate_summaries])}"
    )
    return system, user


def _run_structured_completion(
    provider: SummaryProvider,
    *,
    system_prompt: str,
    user_prompt: str,
    timeout_sec: float,
) -> ProviderResult:
    return provider.generate_structured(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        timeout_sec=timeout_sec,
    )


def generate_summary(
    text: str,
    *,
    provider: SummaryProvider,
    fast_path_threshold: int,
    map_chunk_tokens: int,
    max_chunks: int,
    reduce_batch_size: int,
    timeout_sec: float,
) -> SummaryGenerationResult:
    started_at = time.perf_counter()
    token_usage_total = 0

    if not text.strip():
        raise ValueError("Text must not be empty")

    if token_count(text) < fast_path_threshold:
        system_prompt, user_prompt = _single_pass_prompt(text)
        result = _run_structured_completion(
            provider,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            timeout_sec=timeout_sec,
        )
        token_usage_total += result.token_usage
        generation_ms = int((time.perf_counter() - started_at) * 1000)
        return SummaryGenerationResult(
            summary=result.payload,
            model_used=result.model_used,
            token_usage=token_usage_total,
            generation_ms=generation_ms,
        )

    sections = split_for_map_reduce(text, map_chunk_tokens)
    if not sections:
        raise ValueError("Unable to split text for summary generation")
    if len(sections) > max_chunks:
        raise ValueError(
            f"Text exceeds maximum summarization chunk limit ({len(sections)} > {max_chunks})",
        )

    section_summaries: list[SummaryPayload] = []
    model_used = ""
    for section in sections:
        system_prompt, user_prompt = _map_prompt(section)
        result = _run_structured_completion(
            provider,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            timeout_sec=timeout_sec,
        )
        section_summaries.append(result.payload)
        token_usage_total += result.token_usage
        model_used = result.model_used
        time.sleep(0.2)  # Small courtesy delay — paid tier supports 500+ RPM

    current_level = section_summaries
    while len(current_level) > 1:
        next_level: list[SummaryPayload] = []
        for start in range(0, len(current_level), reduce_batch_size):
            batch = current_level[start : start + reduce_batch_size]
            if len(batch) == 1:
                next_level.append(batch[0])
                continue
            reduce_system, reduce_user = _reduce_prompt(batch)
            try:
                reduce_result = _run_structured_completion(
                    provider,
                    system_prompt=reduce_system,
                    user_prompt=reduce_user,
                    timeout_sec=timeout_sec,
                )
                next_level.append(reduce_result.payload)
                token_usage_total += reduce_result.token_usage
                model_used = reduce_result.model_used or model_used
                time.sleep(0.2)  # Small courtesy delay — paid tier supports 500+ RPM
            except (ValidationError, json.JSONDecodeError):
                next_level.append(
                    SummaryPayload(
                        overview=" ".join(s.overview for s in batch).strip(),
                        key_concepts=[concept for s in batch for concept in s.key_concepts],
                        important_points=[point for s in batch for point in s.important_points],
                        definitions=[definition for s in batch for definition in s.definitions],
                    )
                )
        current_level = next_level

    summary = current_level[0]

    generation_ms = int((time.perf_counter() - started_at) * 1000)
    return SummaryGenerationResult(
        summary=summary,
        model_used=model_used or "unknown",
        token_usage=token_usage_total,
        generation_ms=generation_ms,
    )
