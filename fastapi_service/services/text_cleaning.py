from __future__ import annotations

import re


NOISE_PATTERNS = [
    r"\bperfect\s*-\s*thanks for sharing\b",
    r"\bthanks for sharing\b",
    r"\bhere is a clean\b",
    r"\bexam[- ]ready\b",
    r"\bfinal revision\b",
    r"\brevision summary\b",
    r"\bquiz ready\b",
    r"\brevise fast for the quiz\b",
    r"\bwrite exactly in exam\b",
    r"\bslide \d+\b",
    r"\bpage \d+\b",
    r"\bthank you\b",
]


def clean_extracted_text(text: str) -> str:
    if not text.strip():
        return ""

    text = _preclean_text(text)
    lines = [normalize_line(line) for line in text.splitlines()]
    lines = [line for line in lines if line]

    unique_lines: list[str] = []
    seen: set[str] = set()
    for line in lines:
        key = line.lower()
        if key in seen:
            continue
        seen.add(key)
        unique_lines.append(line)

    filtered = [line for line in unique_lines if not is_noise_line(line)]

    cleaned = "\n".join(filtered)
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()


def normalize_line(line: str) -> str:
    line = line.replace("\u2014", "-").replace("\u2013", "-")
    line = line.replace("•", ". ")
    return re.sub(r"\s+", " ", line).strip()


def is_noise_line(line: str) -> bool:
    if len(line) < 3:
        return True
    if len(line.split()) <= 2 and line.upper() == line:
        return True

    normalized = line.lower().strip()
    if _digit_ratio(normalized) > 0.2:
        return True
    if normalized.count("-") > 8:
        return True
    return any(re.search(pattern, normalized) for pattern in NOISE_PATTERNS)


def _preclean_text(text: str) -> str:
    cleaned = text
    cleaned = re.sub(r"--\s*\d+\s+of\s+\d+\s*--", " ", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\bpage\s+\d+\s+of\s+\d+\b", " ", cleaned, flags=re.IGNORECASE)
    cleaned = cleaned.replace(">", ". ")
    cleaned = cleaned.replace("•", ". ")
    cleaned = re.sub(r"\s{2,}", " ", cleaned)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned


def _digit_ratio(text: str) -> float:
    if not text:
        return 0.0
    digits = sum(1 for char in text if char.isdigit())
    return digits / max(1, len(text))
