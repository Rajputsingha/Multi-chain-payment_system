-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "lastError" TEXT,
ADD COLUMN     "processingAt" TIMESTAMP(3),
ADD COLUMN     "queuedAt" TIMESTAMP(3),
ADD COLUMN     "retryCount" INTEGER NOT NULL DEFAULT 0;
