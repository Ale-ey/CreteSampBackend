/*
  Warnings:

  - You are about to drop the column `antalProvkroppar` on the `ProvProtokoll` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" DROP COLUMN "antalProvkroppar",
ADD COLUMN     "antalProvkropparF" INTEGER,
ADD COLUMN     "antalProvkropparN" INTEGER,
ADD COLUMN     "antalProvkropparTR" INTEGER;
