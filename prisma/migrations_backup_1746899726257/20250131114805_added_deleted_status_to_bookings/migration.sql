-- AlterEnum
ALTER TYPE "BookingStatus" ADD VALUE 'DELETED';

-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_testerId_fkey";

-- AlterTable
ALTER TABLE "Booking" ALTER COLUMN "testerId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_testerId_fkey" FOREIGN KEY ("testerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
