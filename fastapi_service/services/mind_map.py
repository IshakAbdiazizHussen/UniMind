from __future__ import annotations

import json
import re
import time
from collections import deque
from dataclasses import dataclass
from typing import Any, Protocol

import google.generativeai as genai
import tiktoken
from openai import OpenAI
from pydantic import ValidationError

from config import Settings
from schemas.mind_map_response import MindMapPayload


MAX_NODES = 15
MAX_EDGES = 25
ALLOWED_RELATIONS = {"defines", "requires", "part_of", "leads_to", "example_of"}
NODE_TYPE_PRIORITY = {"core": 0, "subconcept": 1, "example": 2}

MIND_MAP_JSON_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "nodes": {
            "type": "array",
            "maxItems": MAX_NODES,
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "id": {"type": "string"},
                    "label": {"type": "string"},
                    "type": {"type": "string", "enum": ["core", "subconcept", "example"]},
                    "description": {"type": "string"},
                },
                "required": ["id", "label", "type", "description"],
            },
        },
        "edges": {
            "type": "array",
            "maxItems": MAX_EDGES,
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "from": {"type": "string"},
                    "to": {"type": "string"},
                    "relation": {
                        "type": "string",
                        "enum": sorted(ALLOWED_RELATIONS),
                    },
                },
                "required": ["from", "to", "relation"],
            },
        },
    },
    "required": ["nodes", "edges"],
}


@dataclass
class MindMapGenerationResult:
    mind_map: MindMapPayload
    model_used: str
    token_usage: int
    generation_ms: int


def is_quota_error(exc: Exception) -> bool:
    message = str(exc).lower()
    return "quota" in message or "resourceexhausted" in message or "429" in message


def _normalize_whitespace(value: str) -> str:
    return " ".join(value.split()).strip()


def _normalize_label(label: str) -> str:
    return _normalize_whitespace(label).strip(".,:;!?")


def _label_key(label: str) -> str:
    return _normalize_label(label).casefold()


def _slugify(label: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", _label_key(label))
    slug = slug.strip("-")
    return slug or "concept"


def _truncate_description(text: str) -> str:
    words = _normalize_whitespace(text).split()
    trimmed = " ".join(words[:20]).strip()
    return trimmed[:160].rstrip(" ,;:")


def _best_type(current: str, candidate: str) -> str:
    return current if NODE_TYPE_PRIORITY[current] <= NODE_TYPE_PRIORITY[candidate] else candidate


def _normalize_payload(payload: MindMapPayload) -> MindMapPayload:
    raw = payload.model_dump(by_alias=True)
    node_by_label: dict[str, dict[str, str]] = {}
    original_id_to_key: dict[str, str] = {}

    for node in raw["nodes"]:
        label = _normalize_label(str(node.get("label", "")))
        if not label:
            continue
        key = _label_key(label)
        original_id = _normalize_whitespace(str(node.get("id", "")))
        if original_id:
            original_id_to_key[original_id] = key
        description = _truncate_description(str(node.get("description", "")))
        if not description:
            description = f"Key idea about {label}."
        candidate = {
            "label": label,
            "type": str(node.get("type", "subconcept")),
            "description": description,
        }
        if candidate["type"] not in NODE_TYPE_PRIORITY:
            candidate["type"] = "subconcept"

        existing = node_by_label.get(key)
        if existing is None:
            node_by_label[key] = candidate
            continue

        existing["type"] = _best_type(existing["type"], candidate["type"])
        if len(candidate["description"]) > len(existing["description"]):
            existing["description"] = candidate["description"]

    ordered_nodes = sorted(
        node_by_label.values(),
        key=lambda node: (NODE_TYPE_PRIORITY[node["type"]], node["label"].casefold()),
    )[:MAX_NODES]

    if not ordered_nodes:
        raise ValueError("Mind map contains no valid nodes")

    if not any(node["type"] == "core" for node in ordered_nodes):
        ordered_nodes[0]["type"] = "core"

    used_ids: set[str] = set()
    key_to_id: dict[str, str] = {}
    nodes: list[dict[str, str]] = []
    for node in ordered_nodes:
        base_id = _slugify(node["label"])
        candidate_id = base_id
        suffix = 2
        while candidate_id in used_ids:
            candidate_id = f"{base_id}-{suffix}"
            suffix += 1
        used_ids.add(candidate_id)
        key = _label_key(node["label"])
        key_to_id[key] = candidate_id
        nodes.append(
            {
                "id": candidate_id,
                "label": node["label"],
                "type": node["type"],
                "description": node["description"],
            }
        )

    allowed_ids = {node["id"] for node in nodes}

    def resolve_node_id(raw_id: Any) -> str | None:
        raw_value = _normalize_whitespace(str(raw_id))
        if not raw_value:
            return None
        mapped_key = original_id_to_key.get(raw_value, _label_key(raw_value))
        return key_to_id.get(mapped_key)

    edge_set: set[tuple[str, str, str]] = set()
    edges: list[dict[str, str]] = []
    for edge in raw["edges"]:
        from_id = resolve_node_id(edge.get("from"))
        to_id = resolve_node_id(edge.get("to"))
        relation = str(edge.get("relation", "")).strip()
        if not from_id or not to_id or from_id == to_id:
            continue
        if from_id not in allowed_ids or to_id not in allowed_ids or relation not in ALLOWED_RELATIONS:
            continue
        edge_key = (from_id, to_id, relation)
        if edge_key in edge_set:
            continue
        edge_set.add(edge_key)
        edges.append({"from": from_id, "to": to_id, "relation": relation})

    core_node = next((node for node in nodes if node["type"] == "core"), nodes[0])
    core_id = core_node["id"]

    for node in nodes:
        if node["id"] == core_id:
            continue
        has_link = any(
            edge["from"] == node["id"]
            or edge["to"] == node["id"]
            for edge in edges
        )
        if has_link:
            continue
        relation = "example_of" if node["type"] == "example" else "part_of"
        edges.append({"from": node["id"], "to": core_id, "relation": relation})

    for node in nodes:
        if node["type"] != "example":
            continue
        linked_as_example = any(
            edge["relation"] == "example_of" and (edge["from"] == node["id"] or edge["to"] == node["id"])
            for edge in edges
        )
        if linked_as_example:
            continue
        edges.append({"from": node["id"], "to": core_id, "relation": "example_of"})

    adjacency: dict[str, set[str]] = {node["id"]: set() for node in nodes}
    for edge in edges:
        adjacency[edge["from"]].add(edge["to"])
        adjacency[edge["to"]].add(edge["from"])

    visited: set[str] = set()
    queue: deque[str] = deque([core_id])
    while queue:
        current = queue.popleft()
        if current in visited:
            continue
        visited.add(current)
        queue.extend(adjacency[current] - visited)

    for node in nodes:
        if node["id"] in visited or node["id"] == core_id:
            continue
        relation = "example_of" if node["type"] == "example" else "part_of"
        edges.append({"from": node["id"], "to": core_id, "relation": relation})
        visited.add(node["id"])

    deduped_edges: list[dict[str, str]] = []
    seen_edges: set[tuple[str, str, str]] = set()
    for edge in edges:
        edge_key = (edge["from"], edge["to"], edge["relation"])
        if edge_key in seen_edges:
            continue
        seen_edges.add(edge_key)
        deduped_edges.append(edge)

    normalized = {"nodes": nodes, "edges": deduped_edges[:MAX_EDGES]}
    return MindMapPayload.model_validate(normalized)


def local_fallback_mind_map(text: str) -> MindMapPayload:
    normalized = _normalize_whitespace(text)
    sentences = [part.strip() for part in re.split(r"[.!?]", normalized) if len(part.strip()) > 30]

    nodes: list[dict[str, str]] = [
        {
            "id": "chapter-topic",
            "label": "Chapter Topic",
            "type": "core",
            "description": "Main concept for this chapter.",
        }
    ]
    edges: list[dict[str, str]] = []

    for index, sentence in enumerate(sentences[:4], start=1):
        words = sentence.split()
        label = " ".join(words[: min(4, len(words))]).title() or f"Concept {index}"
        concept_id = f"concept-{index}"
        nodes.append(
            {
                "id": concept_id,
                "label": label,
                "type": "subconcept",
                "description": _truncate_description(sentence) or "Important supporting concept.",
            }
        )
        edges.append({"from": concept_id, "to": "chapter-topic", "relation": "part_of"})

        example_words = words[min(4, len(words)) : min(12, len(words))]
        if example_words:
            nodes.append(
                {
                    "id": f"example-{index}",
                    "label": f"{label} Example",
                    "type": "example",
                    "description": _truncate_description(" ".join(example_words)) or "Helpful example from the chapter.",
                }
            )
            edges.append({"from": f"example-{index}", "to": concept_id, "relation": "example_of"})

    return _normalize_payload(MindMapPayload.model_validate({"nodes": nodes, "edges": edges}))


@dataclass
class ProviderResult:
    payload: MindMapPayload
    token_usage: int
    model_used: str


class MindMapProvider(Protocol):
    def generate_structured(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        timeout_sec: float,
    ) -> ProviderResult: ...


class OpenAIMindMapProvider:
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
                    "name": "mind_map_schema",
                    "strict": True,
                    "schema": MIND_MAP_JSON_SCHEMA,
                },
            },
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Empty model response")
        payload = _normalize_payload(MindMapPayload.model_validate(json.loads(content)))
        usage = completion.usage.total_tokens if completion.usage and completion.usage.total_tokens else 0
        return ProviderResult(payload=payload, token_usage=usage, model_used=self.model_name)


class GeminiMindMapProvider:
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
            f"{json.dumps(MIND_MAP_JSON_SCHEMA)}"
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
                payload = _normalize_payload(
                    MindMapPayload.model_validate(json.loads(_clean_json_text(content))),
                )
                usage = getattr(response, "usage_metadata", None)
                total_tokens = getattr(usage, "total_token_count", 0) if usage else 0
                return ProviderResult(payload=payload, token_usage=total_tokens, model_used=self.model_name)
            except (ValidationError, json.JSONDecodeError, ValueError) as exc:
                last_error = exc
                continue

        if last_error is not None:
            raise last_error
        raise ValueError("Gemini mind map parsing failed")


def build_mind_map_provider(settings: Settings) -> MindMapProvider:
    provider_name = settings.summary_provider
    model_name = settings.summary_model_name

    if provider_name == "gemini":
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")
        return GeminiMindMapProvider(api_key=settings.gemini_api_key, model_name=model_name)

    if provider_name == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is not configured")
        return OpenAIMindMapProvider(api_key=settings.openai_api_key, model_name=model_name)

    raise ValueError(f"Unsupported SUMMARY_PROVIDER for mind map: {provider_name}")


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
        "You are an expert knowledge graph builder for an AI learning platform.\n\n"
        "Your task is to convert educational content into a structured concept graph optimized for student understanding.\n\n"
        "STRICT RULES:\n\n"
        "1. OUTPUT FORMAT (MANDATORY)\n"
        "Return ONLY valid JSON. No explanations.\n\n"
        "{\n"
        '  "nodes": [\n'
        "    {\n"
        '      "id": "string",\n'
        '      "label": "string",\n'
        '      "type": "core|subconcept|example",\n'
        '      "description": "clear, short explanation (max 20 words)"\n'
        "    }\n"
        "  ],\n"
        '  "edges": [\n'
        "    {\n"
        '      "from": "node_id",\n'
        '      "to": "node_id",\n'
        '      "relation": "defines|requires|part_of|leads_to|example_of"\n'
        "    }\n"
        "  ]\n"
        "}\n\n"
        "2. NODE RULES\n"
        f"- Max {MAX_NODES} nodes total\n"
        '- Use short, canonical names (e.g., "Binary Search", not "Understanding Binary Search Algorithm")\n'
        "- Avoid duplicates or synonyms\n"
        "- Each node must represent a single concept\n"
        "- Prioritize important learning concepts, not minor details\n\n"
        "3. EDGE RULES\n"
        f"- Max {MAX_EDGES} edges\n"
        "- Use ONLY allowed relations:\n"
        "- defines\n"
        "- requires\n"
        "- part_of\n"
        "- leads_to\n"
        "- example_of\n"
        "- Relationships must be meaningful for learning\n\n"
        "4. STRUCTURE RULES\n"
        '- At least 1 "core" concept\n'
        "- Subconcepts must connect to core\n"
        "- Examples must connect to a concept\n\n"
        "5. NORMALIZATION\n"
        '- Merge similar terms (e.g., "AI" and "Artificial Intelligence")\n'
        "- Use consistent naming across nodes\n\n"
        "6. QUALITY\n"
        "- Graph should help a student understand the topic step-by-step\n"
        "- Avoid trivial or obvious nodes"
    )
    user = f"INPUT TEXT:\n{text}"
    return system, user


def _reduce_prompt(maps: list[MindMapPayload]) -> tuple[str, str]:
    system = (
        "You merge multiple educational concept graphs into one coherent learning graph.\n"
        "Return ONLY valid JSON matching the required nodes/edges schema.\n"
        "Preserve the strict limits, deduplicate synonyms, keep one clear core concept, and retain only the most useful learning relationships."
    )
    user = (
        f"Merge these partial concept graphs into one final graph with at most {MAX_NODES} nodes and {MAX_EDGES} edges.\n"
        "Rules:\n"
        "- Merge duplicate concepts using canonical names\n"
        "- Keep prerequisite and part-whole structure clear\n"
        "- Remove redundant or low-value examples first\n"
        "- Ensure the final graph remains connected for learning\n\n"
        f"PARTIAL GRAPHS:\n{json.dumps([item.model_dump(by_alias=True) for item in maps])}"
    )
    return system, user


def _run_structured_completion(
    provider: MindMapProvider,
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


def _fallback_merge(maps: list[MindMapPayload]) -> MindMapPayload:
    merged_nodes: list[dict[str, str]] = []
    merged_edges: list[dict[str, str]] = []
    for item in maps:
        dumped = item.model_dump(by_alias=True)
        merged_nodes.extend(dumped["nodes"])
        merged_edges.extend(dumped["edges"])
    return _normalize_payload(
        MindMapPayload.model_validate({"nodes": merged_nodes, "edges": merged_edges}),
    )


def generate_mind_map(
    text: str,
    *,
    provider: MindMapProvider,
    fast_path_threshold: int,
    map_chunk_tokens: int,
    max_chunks: int,
    reduce_batch_size: int,
    timeout_sec: float,
) -> MindMapGenerationResult:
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
        return MindMapGenerationResult(
            mind_map=result.payload,
            model_used=result.model_used,
            token_usage=token_usage_total,
            generation_ms=generation_ms,
        )

    sections = split_for_map_reduce(text, map_chunk_tokens)
    if not sections:
        raise ValueError("Unable to split text for mind map generation")
    if len(sections) > max_chunks:
        raise ValueError(
            f"Text exceeds maximum mind map chunk limit ({len(sections)} > {max_chunks})",
        )

    section_maps: list[MindMapPayload] = []
    model_used = ""
    for section in sections:
        system_prompt, user_prompt = _single_pass_prompt(section)
        result = _run_structured_completion(
            provider,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            timeout_sec=timeout_sec,
        )
        section_maps.append(result.payload)
        token_usage_total += result.token_usage
        model_used = result.model_used
        time.sleep(0.2)

    current_level = section_maps
    while len(current_level) > 1:
        next_level: list[MindMapPayload] = []
        for start in range(0, len(current_level), reduce_batch_size):
            batch = current_level[start : start + reduce_batch_size]
            if len(batch) == 1:
                next_level.append(batch[0])
                continue
            reduce_system, reduce_user = _reduce_prompt(batch)
            try:
                result = _run_structured_completion(
                    provider,
                    system_prompt=reduce_system,
                    user_prompt=reduce_user,
                    timeout_sec=timeout_sec,
                )
                next_level.append(result.payload)
                token_usage_total += result.token_usage
                model_used = result.model_used or model_used
                time.sleep(0.2)
            except (ValidationError, json.JSONDecodeError, ValueError):
                next_level.append(_fallback_merge(batch))
        current_level = next_level

    generation_ms = int((time.perf_counter() - started_at) * 1000)
    return MindMapGenerationResult(
        mind_map=current_level[0],
        model_used=model_used or "unknown",
        token_usage=token_usage_total,
        generation_ms=generation_ms,
    )
