from __future__ import annotations

import json
import re
import time
from uuid import uuid4
from dataclasses import dataclass
from typing import Any, Protocol

import google.generativeai as genai
import tiktoken
from openai import OpenAI
from pydantic import BaseModel, Field, ValidationError

from config import Settings
from schemas.quiz_response import QuizPayload


QUIZ_JSON_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "questions": {
            "type": "array",
            "minItems": 1,
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "question": {"type": "string"},
                    "options": {
                        "type": "array",
                        "minItems": 4,
                        "maxItems": 4,
                        "items": {"type": "string"},
                    },
                    "correctIndex": {"type": "integer", "minimum": 0, "maximum": 3},
                    "explanation": {"type": "string"},
                },
                "required": ["question", "options", "correctIndex", "explanation"],
            },
        }
    },
    "required": ["questions"],
}


class _RawQuizQuestion(BaseModel):
    """Intermediate model matching exactly what OpenAI/Gemini returns.
    id and type are NOT included here — they are injected by _normalize_quiz_payload.
    """
    question: str = Field(..., min_length=1)
    options: list[str] = Field(..., min_length=4, max_length=4)
    correctIndex: int = Field(..., ge=0, le=3)
    explanation: str = Field(..., min_length=1)


class _RawQuizPayload(BaseModel):
    questions: list[_RawQuizQuestion] = Field(..., min_length=1)


@dataclass
class QuizGenerationResult:
    quiz: QuizPayload
    model_used: str
    token_usage: int
    generation_ms: int


def is_quota_error(exc: Exception) -> bool:
    message = str(exc).lower()
    return "quota" in message or "resourceexhausted" in message or "429" in message


def local_fallback_quiz(text: str, question_count: int) -> QuizPayload:
    normalized = " ".join(line.strip() for line in text.splitlines() if line.strip())
    sentences = [s.strip() for s in re.split(r"[.!?]", normalized) if s.strip()]
    candidates = [s for s in sentences if _is_usable_fallback_fragment(s)]
    if not candidates:
        candidates = _fallback_terms_as_fragments(normalized)
    if not candidates:
        candidates = ["the core chapter concept"]

    questions: list[dict[str, Any]] = []
    templates = [
        "Which statement best reflects the chapter explanation of {topic}?",
        "According to the chapter, what is correct about {topic}?",
        "From the chapter content, which option is most accurate for {topic}?",
    ]
    for idx in range(question_count):
        src = candidates[idx % len(candidates)]
        prompt = _truncate_fragment(src, 80)
        correct = _build_supported_option(src)
        options = [
            correct,
            f"A claim not supported by chapter evidence about {prompt}",
            f"An external statement not grounded in the chapter text for {prompt}",
            f"A contradictory interpretation of {prompt}",
        ]
        questions.append(
            {
                "id": str(uuid4()),
                "type": "mcq",
                "question": templates[idx % len(templates)].format(topic=prompt),
                "options": options,
                "correctIndex": 0,
                "explanation": "The correct option is grounded in chapter content. Others are distractors.",
            }
        )

    return QuizPayload(
        title=f"Chapter Quiz ({question_count} questions)",
        questions=questions,
    )


def _is_usable_fallback_fragment(text: str) -> bool:
    lower = text.lower().strip()
    if len(lower) < 20 or len(lower) > 220:
        return False
    if re.fullmatch(r"[\d\W_]+", lower):
        return False
    noise_markers = [
        "thanks for sharing",
        "exam-ready",
        "final revision",
        "quiz ready",
        "write exactly in exam",
        "slide",
        "page",
    ]
    if any(marker in lower for marker in noise_markers):
        return False
    return True


def _fallback_terms_as_fragments(text: str) -> list[str]:
    words = [w.strip(" ,;:()[]{}\"'").lower() for w in text.split()]
    freq: dict[str, int] = {}
    for word in words:
        if len(word) < 5 or not word.isalpha():
            continue
        if word in {"chapter", "content", "slides", "summary", "quiz"}:
            continue
        freq[word] = freq.get(word, 0) + 1
    terms = [term for term, _ in sorted(freq.items(), key=lambda item: item[1], reverse=True)[:6]]
    return [f"the concept of {term}" for term in terms]


def _truncate_fragment(text: str, max_len: int) -> str:
    clean = re.sub(r"\s+", " ", text).strip()
    if len(clean) <= max_len:
        return clean
    return clean[: max_len - 1].rstrip() + "…"


def _build_supported_option(fragment: str) -> str:
    clean = _truncate_fragment(fragment, 140)
    return f"The chapter states that {clean[0].lower() + clean[1:] if len(clean) > 1 else clean}."


@dataclass
class ProviderResult:
    payload: QuizPayload
    token_usage: int
    model_used: str


class QuizProvider(Protocol):
    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult: ...


class OpenAIQuizProvider:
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
                    "name": "quiz_schema",
                    "strict": True,
                    "schema": QUIZ_JSON_SCHEMA,
                },
            },
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Empty model response")
        # Parse into _RawQuizPayload (no id/type) — _normalize_quiz_payload injects those.
        raw = _RawQuizPayload.model_validate(json.loads(content))
        payload = _raw_to_quiz_payload(raw)
        usage = completion.usage.total_tokens if completion.usage and completion.usage.total_tokens else 0
        return ProviderResult(payload=payload, token_usage=usage, model_used=self.model_name)


class GeminiQuizProvider:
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
            "Return ONLY valid JSON. No markdown. No explanation. No code fences.\n"
            "JSON must match this schema exactly:\n"
            f"{json.dumps(QUIZ_JSON_SCHEMA)}"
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
                raw = _RawQuizPayload.model_validate(json.loads(_clean_json_text(content)))
                payload = _raw_to_quiz_payload(raw)
                usage = getattr(response, "usage_metadata", None)
                total_tokens = getattr(usage, "total_token_count", 0) if usage else 0
                return ProviderResult(payload=payload, token_usage=total_tokens, model_used=self.model_name)
            except (ValidationError, json.JSONDecodeError) as exc:
                last_error = exc
                continue

        if last_error is not None:
            raise last_error
        raise ValueError("Gemini quiz parsing failed")


def build_quiz_provider(settings: Settings) -> QuizProvider:
    if settings.quiz_provider == "gemini":
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")
        return GeminiQuizProvider(
            api_key=settings.gemini_api_key,
            model_name=settings.quiz_model_name,
        )

    if settings.quiz_provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is not configured")
        return OpenAIQuizProvider(
            api_key=settings.openai_api_key,
            model_name=settings.quiz_model_name,
        )

    raise ValueError(f"Unsupported QUIZ_PROVIDER: {settings.quiz_provider}")


def _raw_to_quiz_payload(raw: _RawQuizPayload) -> QuizPayload:
    """Convert a raw (API response) quiz into a QuizPayload with placeholder id/type.
    _normalize_quiz_payload will overwrite these with fresh UUIDs anyway.
    """
    questions = [
        {
            "id": str(uuid4()),
            "type": "mcq",
            "question": q.question,
            "options": q.options,
            "correctIndex": q.correctIndex,
            "explanation": q.explanation,
        }
        for q in raw.questions
    ]
    return QuizPayload(
        title=f"Chapter Quiz ({len(questions)} questions)",
        questions=questions,
    )


def generate_quiz(
    text: str,
    *,
    provider: QuizProvider,
    question_count: int,
    difficulty: str,
    max_source_tokens: int,
    timeout_sec: float,
) -> QuizGenerationResult:
    started_at = time.perf_counter()

    if not text.strip():
        raise ValueError("Text must not be empty")

    source_text = _truncate_by_tokens(text, max_source_tokens)
    system_prompt, user_prompt = _quiz_prompt(source_text, question_count, difficulty)
    result = provider.generate_structured(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        timeout_sec=timeout_sec,
    )

    payload = _normalize_quiz_payload(result.payload, question_count)

    generation_ms = int((time.perf_counter() - started_at) * 1000)
    return QuizGenerationResult(
        quiz=payload,
        model_used=result.model_used,
        token_usage=result.token_usage,
        generation_ms=generation_ms,
    )


def _quiz_prompt(text: str, question_count: int, difficulty: str) -> tuple[str, str]:
    system = (
        "You are an academic quiz generation engine. "
        "Generate questions ONLY from the provided chapter content. "
        "Do not use external knowledge and do not invent missing topics. "
        "Do not include conversational or instructional meta text. "
        "Do not copy chapter sentences verbatim as questions or options. "
        "Return ONLY valid JSON matching the schema."
    )
    user = (
        f"Create exactly {question_count} multiple-choice questions from this chapter text.\n"
        "Rules:\n"
        "- Keep questions factual and grounded in the provided text\n"
        "- Focus on conceptual understanding, definitions, relationships, and applications\n"
        "- Avoid trivial copy-paste questions\n"
        "- Ignore slide labels, headers/footers, and any conversational artifacts\n"
        f"- Difficulty level: {difficulty}\n"
        "- Exactly 4 options per question\n"
        "- correctIndex must be 0, 1, 2, or 3\n"
        "- Provide a short explanation for the correct answer\n\n"
        f"Chapter text:\n{text}"
    )
    return system, user


def _clean_json_text(raw: str) -> str:
    clean = raw.strip()
    if clean.startswith("```"):
        parts = clean.split("```")
        if len(parts) >= 2:
            clean = parts[1]
        clean = clean.replace("json", "", 1).strip()
    return clean.strip()


def _truncate_by_tokens(text: str, max_tokens: int) -> str:
    if not text.strip():
        return ""

    encoding = tiktoken.get_encoding("cl100k_base")
    tokens = encoding.encode(text)
    capped = max(1, max_tokens)
    if len(tokens) <= capped:
        return text
    return encoding.decode(tokens[:capped]).strip()


def _normalize_quiz_payload(payload: QuizPayload, question_count: int) -> QuizPayload:
    if len(payload.questions) < question_count:
        raise ValueError("Model returned fewer questions than requested")
    questions = payload.questions[:question_count]
    normalized = [
        {
            "id": str(uuid4()),
            "type": "mcq",
            "question": item.question,
            "options": item.options,
            "correctIndex": item.correctIndex,
            "explanation": item.explanation,
        }
        for item in questions
    ]
    return QuizPayload(
        title=f"Chapter Quiz ({len(normalized)} questions)",
        questions=normalized,
    )
