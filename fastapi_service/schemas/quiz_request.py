from pydantic import BaseModel, Field
from typing import Literal


class GenerateQuizRequest(BaseModel):
    chapterId: str = Field(..., min_length=1)
    text: str = Field(..., min_length=1)
    questionCount: int = Field(default=8, ge=1, le=20)
    difficulty: Literal["easy", "medium", "hard"] = "medium"
