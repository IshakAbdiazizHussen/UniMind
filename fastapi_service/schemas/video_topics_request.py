from pydantic import BaseModel, Field


class ExtractVideoTopicsRequest(BaseModel):
    chapterId: str = Field(..., min_length=1)
    text: str = Field(..., min_length=1)
