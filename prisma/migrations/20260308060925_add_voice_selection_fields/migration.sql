-- AlterTable
ALTER TABLE "Agent" ADD COLUMN     "voiceLang" TEXT,
ADD COLUMN     "voiceName" TEXT,
ADD COLUMN     "voiceProvider" TEXT NOT NULL DEFAULT 'gtts';
