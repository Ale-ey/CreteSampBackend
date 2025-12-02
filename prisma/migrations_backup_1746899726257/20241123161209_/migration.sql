/*
  Warnings:

  - Added the required column `leverandeFabrik` to the `ProvProtokoll` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" ADD COLUMN     "leverandeFabrik" TEXT NOT NULL,
ADD COLUMN     "uploadedImages" TEXT[];
