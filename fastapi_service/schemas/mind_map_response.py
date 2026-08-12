from typing import Literal

from pydantic import BaseModel, Field


class MindMapNode(BaseModel):
    id: str = Field(..., min_length=1)
    label: str = Field(..., min_length=1)
    type: Literal["core", "subconcept", "example"]
    description: str = Field(..., min_length=1, max_length=160)


class MindMapEdge(BaseModel):
    from_: str = Field(..., alias="from", min_length=1)
    to: str = Field(..., min_length=1)
    relation: Literal["defines", "requires", "part_of", "leads_to", "example_of"]


class MindMapPayload(BaseModel):
    nodes: list[MindMapNode]
    edges: list[MindMapEdge]


class GenerateMindMapResponse(BaseModel):
    chapterId: str
    mindMap: MindMapPayload
    modelUsed: str
    tokenUsage: int
    generationMs: int
