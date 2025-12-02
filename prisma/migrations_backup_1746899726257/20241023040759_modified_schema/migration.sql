/*
  Warnings:

  - Added the required column `updatedAt` to the `ProvProtokoll` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "ProvProtokoll_orderNumber_idx" ON "ProvProtokoll"("orderNumber");

-- CreateIndex
CREATE INDEX "ProvProtokoll_littroNumber_idx" ON "ProvProtokoll"("littroNumber");
