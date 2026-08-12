from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any, Protocol

import google.generativeai as genai
from openai import OpenAI
from pydantic import ValidationError

from config import Settings
from schemas.rag_response import RAGAnswerPayload


RAG_JSON_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "answer": {"type": "string"},
        "confidence": {"type": "string", "enum": ["low", "medium", "high"]},
        "evidence": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "chunkPosition": {"type": "integer", "minimum": 0},
                },
                "required": ["chunkPosition"],
            },
        },
    },
    "required": ["answer", "confidence", "evidence"],
}


@dataclass
class RAGProviderResult:
    payload: RAGAnswerPayload


class RAGProvider(Protocol):
    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> RAGProviderResult: ...


class OpenAIRAGProvider:
    def __init__(self, api_key: str, model_name: str) -> None:
        self.client = OpenAI(api_key=api_key)
        self.model_name = model_name

    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> RAGProviderResult:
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
                    "name": "rag_answer_schema",
                    "strict": True,
                    "schema": RAG_JSON_SCHEMA,
                },
            },
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Empty model response")
        return RAGProviderResult(payload=RAGAnswerPayload.model_validate(json.loads(content)))


class GeminiRAGProvider:
    def __init__(self, api_key: str, model_name: str) -> None:
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(model_name)

    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> RAGProviderResult:
        prompt = (
            f"{system_prompt}\n\n"
            f"{user_prompt}\n\n"
            "Return ONLY valid JSON. No markdown. No explanation. No code fences.\n"
            "JSON must match this schema exactly:\n"
            f"{json.dumps(RAG_JSON_SCHEMA)}"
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
                parsed = json.loads(_clean_json_text(content))
                payload = RAGAnswerPayload.model_validate(parsed)
                return RAGProviderResult(payload=payload)
            except (ValidationError, json.JSONDecodeError) as exc:
                last_error = exc
                continue

        if last_error is not None:
            raise last_error
        raise ValueError("Gemini response parsing failed")


def build_rag_provider(settings: Settings) -> RAGProvider:
    if settings.rag_provider == "gemini":
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")
        return GeminiRAGProvider(settings.gemini_api_key, settings.rag_model_name)

    if settings.rag_provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is not configured")
        return OpenAIRAGProvider(settings.openai_api_key, settings.rag_model_name)

    raise ValueError(f"Unsupported RAG_PROVIDER: {settings.rag_provider}")


def build_rag_prompts(question: str, summary: str | None, chunks: list[tuple[int, str]]) -> tuple[str, str]:
    clean_question = _sanitize_text(question)
    clean_summary = _sanitize_text(summary) if summary else ""
    evidence_lines = "\n".join(
        f"{index}. {_sanitize_text(content)}" for index, content in chunks if content.strip()
    )
    system_prompt = (
        "You are an academic assistant. Use ONLY the provided retrieved evidence to answer. "
        "Do NOT hallucinate. If evidence is insufficient, explicitly say you do not know."
    )
    user_prompt = (
        "Answer the question with grounded evidence only.\n\n"
        f"Global summary (secondary context):\n{clean_summary or 'N/A'}\n\n"
        f"Retrieved evidence (primary context):\n{evidence_lines}\n\n"
        f"Question:\n{clean_question}"
    )
    return system_prompt, user_prompt


def generate_rag_answer(
    *,
    provider: RAGProvider,
    question: str,
    summary: str | None,
    chunks: list[tuple[int, str]],
    timeout_sec: float,
) -> RAGAnswerPayload:
    system_prompt, user_prompt = build_rag_prompts(question, summary, chunks)
    result = provider.generate_structured(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        timeout_sec=timeout_sec,
    )
    return result.payload


def _clean_json_text(raw: str) -> str:
    clean = raw.strip()
    if clean.startswith("```"):
        parts = clean.split("```")
        if len(parts) >= 2:
            clean = parts[1]
        clean = clean.replace("json", "", 1).strip()
    return clean.strip()


def _sanitize_text(value: str | None) -> str:
    if not value:
        return ""
    return value.replace("\x00", "").strip()
