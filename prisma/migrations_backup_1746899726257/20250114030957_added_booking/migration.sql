-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "testerId" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "arbetsplatsAddress" TEXT NOT NULL,
    "kundName" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "provningType" TEXT NOT NULL,
    "leverandeFabrik" TEXT NOT NULL,
    "testingType" JSONB[],
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "contactPerson" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Booking_testerId_idx" ON "Booking"("testerId");

-- CreateIndex
CREATE INDEX "Booking_orderNumber_idx" ON "Booking"("orderNumber");

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_testerId_fkey" FOREIGN KEY ("testerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
