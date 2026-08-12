from typing import Literal

from pydantic import BaseModel, Field


class RAGEvidenceItem(BaseModel):
    chunkPosition: int = Field(..., ge=0)


class RAGAnswerPayload(BaseModel):
    answer: str = Field(..., min_length=1)
    confidence: Literal["low", "medium", "high"]
    evidence: list[RAGEvidenceItem]
