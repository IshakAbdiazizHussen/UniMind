DROP INDEX IF EXISTS document_chunks_embedding_idx;

ALTER TABLE "DocumentChunk"
ALTER COLUMN "embedding" TYPE vector(1536);

CREATE INDEX document_chunks_embedding_idx
ON "DocumentChunk"
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
