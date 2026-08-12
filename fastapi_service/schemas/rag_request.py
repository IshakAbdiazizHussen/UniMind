from pydantic import BaseModel, Field


class RAGEvidenceInput(BaseModel):
    chunkPosition: int = Field(..., ge=0)
    content: str = Field(..., min_length=1)


class RAGAnswerRequest(BaseModel):
    question: str = Field(..., min_length=1)
    summary: str | None = None
    chunks: list[RAGEvidenceInput] = Field(..., min_length=1)
