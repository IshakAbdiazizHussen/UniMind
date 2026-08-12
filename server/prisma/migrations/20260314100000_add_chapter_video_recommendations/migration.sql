CREATE TABLE "ChapterVideoRecommendation" (
  "id" UUID NOT NULL,
  "chapterId" UUID NOT NULL,
  "provider" TEXT NOT NULL DEFAULT 'youtube',
  "content" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ChapterVideoRecommendation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ChapterVideoRecommendation_chapterId_key"
ON "ChapterVideoRecommendation"("chapterId");

ALTER TABLE "ChapterVideoRecommendation"
ADD CONSTRAINT "ChapterVideoRecommendation_chapterId_fkey"
FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
