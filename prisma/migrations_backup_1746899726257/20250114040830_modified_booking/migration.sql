/*
  Warnings:

  - You are about to drop the column `contactPerson` on the `Booking` table. All the data in the column will be lost.
  - You are about to drop the column `leverandeFabrik` on the `Booking` table. All the data in the column will be lost.
  - Added the required column `arbetsplatsNumber` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `kundNummer` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `littroNumber` to the `Booking` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Booking" DROP COLUMN "contactPerson",
DROP COLUMN "leverandeFabrik",
ADD COLUMN     "arbetsplatsNumber" TEXT NOT NULL,
ADD COLUMN     "kundNummer" TEXT NOT NULL,
ADD COLUMN     "littroNumber" TEXT NOT NULL,
ADD COLUMN     "provtagningsdatum" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
