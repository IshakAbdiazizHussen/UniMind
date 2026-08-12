from pydantic import BaseModel, Field


class SummaryConcept(BaseModel):
    term: str = Field(..., min_length=1)
    explanation: str = Field(..., min_length=1)


class SummaryDefinition(BaseModel):
    term: str = Field(..., min_length=1)
    definition: str = Field(..., min_length=1)


class SummaryPayload(BaseModel):
    overview: str = Field(..., min_length=1)
    key_concepts: list[SummaryConcept]
    important_points: list[str]
    definitions: list[SummaryDefinition]


class GenerateSummaryResponse(BaseModel):
    chapterId: str
    summary: SummaryPayload
    modelUsed: str
    tokenUsage: int
    generationMs: int
