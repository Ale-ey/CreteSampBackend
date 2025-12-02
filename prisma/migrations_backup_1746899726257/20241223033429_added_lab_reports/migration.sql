-- CreateEnum
CREATE TYPE "LabbStatus" AS ENUM ('PENDING', 'COMPLETED');

-- AlterTable
ALTER TABLE "ProvProtokoll" ADD COLUMN     "ankomstdatum" TIMESTAMP(3),
ADD COLUMN     "antalProvkroppar" INTEGER,
ADD COLUMN     "labbOrdernummer" TEXT,
ADD COLUMN     "labbSignatur" TEXT,
ADD COLUMN     "labbStatus" "LabbStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "provdatum" TIMESTAMP(3);
