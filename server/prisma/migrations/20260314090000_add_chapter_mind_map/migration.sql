CREATE TABLE "MindMap" (
  "id" UUID NOT NULL,
  "chapterId" UUID NOT NULL,
  "content" JSONB NOT NULL,
  "modelUsed" TEXT,
  "tokenUsage" INTEGER,
  "generationMs" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "MindMap_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MindMap_chapterId_key" ON "MindMap"("chapterId");

ALTER TABLE "MindMap"
ADD CONSTRAINT "MindMap_chapterId_fkey"
FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
