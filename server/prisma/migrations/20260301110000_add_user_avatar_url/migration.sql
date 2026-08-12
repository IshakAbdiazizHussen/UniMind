-- Add optional avatar URL to support profile images (e.g., Google picture claim)
ALTER TABLE "User"
ADD COLUMN "avatarUrl" TEXT;

