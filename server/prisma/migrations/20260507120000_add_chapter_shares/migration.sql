ALTER TABLE "Chapter"
ADD COLUMN "isPublished" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "ChapterShare" (
  "id" UUID NOT NULL,
  "chapterId" UUID NOT NULL,
  "shareId" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "whatsappGroupInviteUrl" TEXT,
  "createdBy" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ChapterShare_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ChapterShare_shareId_key" ON "ChapterShare"("shareId");
CREATE INDEX "ChapterShare_chapterId_idx" ON "ChapterShare"("chapterId");
CREATE INDEX "ChapterShare_createdBy_idx" ON "ChapterShare"("createdBy");

ALTER TABLE "ChapterShare"
ADD CONSTRAINT "ChapterShare_chapterId_fkey"
FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
