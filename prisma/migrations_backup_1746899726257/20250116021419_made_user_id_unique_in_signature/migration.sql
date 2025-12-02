/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `Signature` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Signature_userId_key" ON "Signature"("userId");
