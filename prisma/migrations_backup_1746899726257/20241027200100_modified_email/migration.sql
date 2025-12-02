/*
  Warnings:

  - You are about to drop the column `recipientEmail` on the `ProvProtokoll` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" DROP COLUMN "recipientEmail",
ADD COLUMN     "recipientEmails" TEXT[];
