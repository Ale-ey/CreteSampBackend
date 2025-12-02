-- CreateEnum
CREATE TYPE "ProtocolStatus" AS ENUM ('DRAFT', 'SUBMITTED');

-- AlterTable
ALTER TABLE "ProvProtokoll" ADD COLUMN     "status" "ProtocolStatus";
