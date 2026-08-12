from __future__ import annotations

import logging
import os
from typing import List

from dotenv import load_dotenv
from openai import OpenAI

# Ensure .env is loaded before reading env vars at module import time.
load_dotenv()

logger = logging.getLogger(__name__)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")


def encode_chunks(chunks: List[str]) -> List[List[float]]:
    """
    Generate embeddings using OpenAI API.
    """
    if not chunks:
        return []

    try:
        response = client.embeddings.create(
            model=EMBEDDING_MODEL,
            input=chunks
        )
        return [item.embedding for item in response.data]
    except Exception as exc:
        logger.exception("Failed to generate embeddings for chunks")
        raise RuntimeError("Embedding generation failed") from exc


def encode_query(query: str) -> List[float]:
    """
    Generate embedding for a single query.
    """
    try:
        response = client.embeddings.create(
            model=EMBEDDING_MODEL,
            input=[query]
        )
        return response.data[0].embedding
    except Exception as exc:
        logger.exception("Failed to generate embedding for query")
        raise RuntimeError("Query embedding generation failed") from exc