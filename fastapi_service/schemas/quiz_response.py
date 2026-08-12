from pydantic import BaseModel, Field, conint
from uuid import UUID
from typing import Literal


class QuizQuestion(BaseModel):
    id: UUID
    type: Literal["mcq"]
    question: str = Field(..., min_length=1)
    options: list[str] = Field(..., min_length=4, max_length=4)
    correctIndex: conint(ge=0, le=3)
    explanation: str = Field(..., min_length=1)


class QuizPayload(BaseModel):
    title: str = Field(..., min_length=1)
    questions: list[QuizQuestion] = Field(..., min_length=1)


class GenerateQuizResponse(BaseModel):
    chapterId: str
    quiz: QuizPayload
    modelUsed: str
    tokenUsage: int
    generationMs: int
