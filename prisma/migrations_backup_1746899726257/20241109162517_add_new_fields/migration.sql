/*
  Warnings:

  - Changed the type of `tilsatsmedel` on the `ProvProtokoll` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" ADD COLUMN     "extraInfo" TEXT,
DROP COLUMN "tilsatsmedel",
ADD COLUMN     "tilsatsmedel" JSONB NOT NULL;
