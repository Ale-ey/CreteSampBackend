/*
  Warnings:

  - You are about to drop the column `lass1` on the `ProvProtokoll` table. All the data in the column will be lost.
  - You are about to drop the column `lass2` on the `ProvProtokoll` table. All the data in the column will be lost.
  - You are about to drop the column `lass3` on the `ProvProtokoll` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" DROP COLUMN "lass1",
DROP COLUMN "lass2",
DROP COLUMN "lass3",
ADD COLUMN     "lassData" JSONB[];
