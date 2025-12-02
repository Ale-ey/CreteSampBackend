/*
  Warnings:

  - The `testingType` column on the `ProvProtokoll` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "ProvProtokoll" DROP COLUMN "testingType",
ADD COLUMN     "testingType" JSONB[];
