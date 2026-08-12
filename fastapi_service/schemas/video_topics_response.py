from pydantic import BaseModel, Field


class ExtractVideoTopicsResponse(BaseModel):
    chapterId: str
    topics: list[str] = Field(..., min_length=1)
    modelUsed: str
    tokenUsage: int
    generationMs: int
