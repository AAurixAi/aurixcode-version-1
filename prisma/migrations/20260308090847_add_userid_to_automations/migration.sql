/*
  Warnings:

  - Added the required column `userId` to the `Automation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Automation" ADD COLUMN     "userId" TEXT NOT NULL,
ALTER COLUMN "organizationId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Automation_userId_idx" ON "Automation"("userId");
