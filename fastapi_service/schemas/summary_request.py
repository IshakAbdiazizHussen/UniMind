from pydantic import BaseModel, Field


class GenerateSummaryRequest(BaseModel):
    chapterId: str = Field(..., min_length=1)
    text: str = Field(..., min_length=1)

