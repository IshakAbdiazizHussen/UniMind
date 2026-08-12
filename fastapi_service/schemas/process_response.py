from pydantic import BaseModel


class ChunkEmbedding(BaseModel):
    content: str
    embedding: list[float]


class ProcessChapterResponse(BaseModel):
    chapterId: str
    chunks: list[ChunkEmbedding]
