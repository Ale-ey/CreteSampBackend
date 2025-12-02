/*
  Warnings:

  - Added the required column `profession` to the `Recipient` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Recipient" ADD COLUMN     "profession" TEXT NOT NULL;
