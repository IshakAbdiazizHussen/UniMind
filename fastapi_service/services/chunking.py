from __future__ import annotations

import re

import tiktoken


def _token_lengths_for_words(words: list[str], encoding: tiktoken.Encoding) -> list[int]:
    lengths: list[int] = []
    for index, word in enumerate(words):
        token_source = word if index == 0 else f" {word}"
        lengths.append(len(encoding.encode(token_source)))
    return lengths


def _slice_for_overlap(token_lengths: list[int], end_index: int, overlap_tokens: int) -> int:
    overlap = 0
    start_index = end_index
    while start_index > 0 and overlap < overlap_tokens:
        start_index -= 1
        overlap += token_lengths[start_index]
    if start_index >= end_index:
        return max(0, end_index - 1)
    return start_index


def chunk_text(
    text: str,
    target_tokens: int = 450,
    min_tokens: int = 400,
    max_tokens: int = 500,
    overlap_tokens: int = 60,
) -> list[str]:
    clean_text = re.sub(r"\s+", " ", text).strip()
    if not clean_text:
        return []

    words = clean_text.split(" ")
    encoding = tiktoken.get_encoding("cl100k_base")
    token_lengths = _token_lengths_for_words(words, encoding)

    chunks: list[str] = []
    start = 0
    total_words = len(words)

    while start < total_words:
        end = start
        current_tokens = 0

        while end < total_words:
            next_tokens = current_tokens + token_lengths[end]
            if next_tokens > max_tokens and current_tokens >= min_tokens:
                break
            if next_tokens > target_tokens and current_tokens >= min_tokens:
                break
            current_tokens = next_tokens
            end += 1

        if end == start:
            end = min(total_words, start + 1)

        chunk = " ".join(words[start:end]).strip()
        if chunk:
            chunks.append(chunk)

        if end >= total_words:
            break

        next_start = _slice_for_overlap(token_lengths, end, overlap_tokens)
        if next_start <= start:
            next_start = min(total_words, start + 1)
        start = next_start

    return chunks
