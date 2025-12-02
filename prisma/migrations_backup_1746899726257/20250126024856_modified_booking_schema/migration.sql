-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "kontaktInfo" TEXT,
ADD COLUMN     "urtvattningsprov" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "kundNummer" DROP NOT NULL,
ALTER COLUMN "littroNumber" DROP NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "information" TEXT;
