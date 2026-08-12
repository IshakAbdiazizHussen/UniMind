ALTER TABLE "DocumentChunk"
ADD COLUMN "position" INTEGER;

WITH ranked AS (
  SELECT "id", ROW_NUMBER() OVER (PARTITION BY "chapterId" ORDER BY "createdAt", "id") - 1 AS rn
  FROM "DocumentChunk"
)
UPDATE "DocumentChunk" AS dc
SET "position" = ranked.rn
FROM ranked
WHERE dc."id" = ranked."id";

ALTER TABLE "DocumentChunk"
ALTER COLUMN "position" SET NOT NULL;

CREATE UNIQUE INDEX "DocumentChunk_chapterId_position_key"
ON "DocumentChunk"("chapterId", "position");
