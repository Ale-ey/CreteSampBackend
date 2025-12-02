-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'WAITING', 'DELETED');

-- CreateEnum
CREATE TYPE "LabbStatus" AS ENUM ('PENDING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ProtocolStatus" AS ENUM ('DRAFT', 'SUBMITTED');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'TESTER', 'LAB_WORKER', 'CUSTOMER');

-- CreateTable
CREATE TABLE "Arbetsplats" (
    "id" TEXT NOT NULL,
    "arbetsplatsNumber" TEXT NOT NULL,
    "arbetsplatsAddress" TEXT NOT NULL,
    "kundId" TEXT NOT NULL,
    "littroNumbers" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Arbetsplats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "testerId" TEXT,
    "orderNumber" TEXT NOT NULL,
    "arbetsplatsAddress" TEXT NOT NULL,
    "kundName" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "provningType" TEXT NOT NULL,
    "testingType" JSONB[],
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "arbetsplatsNumber" TEXT NOT NULL,
    "kundNummer" TEXT,
    "littroNumber" TEXT,
    "provtagningsdatum" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "frysKub" JSONB,
    "tryckKub" JSONB,
    "extraInfo" TEXT,
    "kontaktInfo" TEXT,
    "urvaskningsprov" BOOLEAN NOT NULL DEFAULT false,
    "movedFromConfirmed" BOOLEAN NOT NULL DEFAULT false,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL,
    "kundNummer" TEXT NOT NULL,
    "kundName" TEXT NOT NULL,
    "arbetsplatsNumbers" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerEvent" (
    "id" TEXT NOT NULL,
    "kundId" TEXT NOT NULL,
    "arbetsplatsNumber" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "littroNumber" TEXT NOT NULL,
    "fabrik" TEXT NOT NULL,
    "bilNummer" TEXT NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "comment" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "eventType" TEXT NOT NULL DEFAULT 'nyHandelse',
    "orsak" TEXT,

    CONSTRAINT "CustomerEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailAddress" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailAddress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogisticsInfo" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "information" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,

    CONSTRAINT "LogisticsInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductName" (
    "id" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductName_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProvProtokoll" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "littroNumber" TEXT NOT NULL,
    "kundNummer" TEXT NOT NULL,
    "arbetsplatsNumber" TEXT NOT NULL,
    "kundName" TEXT NOT NULL,
    "arbetsplatsAddress" TEXT NOT NULL,
    "produktName" TEXT NOT NULL,
    "vct" TEXT NOT NULL,
    "dMax" TEXT NOT NULL,
    "lufthalt" TEXT NOT NULL,
    "cementType" TEXT NOT NULL,
    "signatureUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "recipientEmails" TEXT[],
    "testingType" JSONB[],
    "createdBy" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lassData" JSONB[],
    "pdfUrl" TEXT,
    "extraInfo" TEXT,
    "tilsatsmedel" JSONB,
    "provtagningsdatum" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fortlopandeBetongprovning" BOOLEAN NOT NULL DEFAULT false,
    "leverandeFabrik" TEXT,
    "uploadedImages" TEXT[],
    "imageFiles" TEXT[],
    "provningType" TEXT,
    "internalPdfUrl" TEXT,
    "endTime" TEXT,
    "startTime" TEXT,
    "ankomstdatum" TIMESTAMP(3),
    "labbOrdernummer" TEXT,
    "labbSignatur" TEXT,
    "labbStatus" "LabbStatus" NOT NULL DEFAULT 'PENDING',
    "provdatum" TIMESTAMP(3),
    "antalProvkropparF" TEXT,
    "antalProvkropparN" TEXT,
    "antalProvkropparTR" TEXT,
    "labbetsFakturanummer" TEXT,
    "bookingId" TEXT,
    "status" "ProtocolStatus",
    "provdatumMultiple" TEXT,
    "deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProvProtokoll_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recipient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "profession" TEXT NOT NULL,

    CONSTRAINT "Recipient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Signature" (
    "id" TEXT NOT NULL,
    "signatureData" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Signature_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "user_role" "Role" NOT NULL DEFAULT 'TESTER',
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "image" TEXT,
    "phone" TEXT,
    "kundNummer" TEXT,
    "information" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CustomerToProvProtokoll" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Arbetsplats_arbetsplatsNumber_key" ON "Arbetsplats"("arbetsplatsNumber");

-- CreateIndex
CREATE INDEX "Arbetsplats_kundId_idx" ON "Arbetsplats"("kundId");

-- CreateIndex
CREATE INDEX "Booking_orderNumber_idx" ON "Booking"("orderNumber");

-- CreateIndex
CREATE INDEX "Booking_testerId_idx" ON "Booking"("testerId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_kundNummer_key" ON "Customer"("kundNummer");

-- CreateIndex
CREATE INDEX "CustomerEvent_eventDate_idx" ON "CustomerEvent"("eventDate");

-- CreateIndex
CREATE INDEX "CustomerEvent_kundId_idx" ON "CustomerEvent"("kundId");

-- CreateIndex
CREATE INDEX "CustomerEvent_userId_idx" ON "CustomerEvent"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "EmailAddress_email_key" ON "EmailAddress"("email");

-- CreateIndex
CREATE UNIQUE INDEX "LogisticsInfo_date_key" ON "LogisticsInfo"("date");

-- CreateIndex
CREATE INDEX "LogisticsInfo_userId_idx" ON "LogisticsInfo"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductName_productName_key" ON "ProductName"("productName");

-- CreateIndex
CREATE INDEX "ProvProtokoll_littroNumber_idx" ON "ProvProtokoll"("littroNumber");

-- CreateIndex
CREATE INDEX "ProvProtokoll_orderNumber_idx" ON "ProvProtokoll"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Recipient_phone_key" ON "Recipient"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Signature_userId_key" ON "Signature"("userId");

-- CreateIndex
CREATE INDEX "Signature_userId_idx" ON "Signature"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "_CustomerToProvProtokoll_AB_unique" ON "_CustomerToProvProtokoll"("A", "B");

-- CreateIndex
CREATE INDEX "_CustomerToProvProtokoll_B_index" ON "_CustomerToProvProtokoll"("B");

-- AddForeignKey
ALTER TABLE "Arbetsplats" ADD CONSTRAINT "Arbetsplats_kundId_fkey" FOREIGN KEY ("kundId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_testerId_fkey" FOREIGN KEY ("testerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerEvent" ADD CONSTRAINT "CustomerEvent_kundId_fkey" FOREIGN KEY ("kundId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerEvent" ADD CONSTRAINT "CustomerEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogisticsInfo" ADD CONSTRAINT "LogisticsInfo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProvProtokoll" ADD CONSTRAINT "ProvProtokoll_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Signature" ADD CONSTRAINT "Signature_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CustomerToProvProtokoll" ADD CONSTRAINT "_CustomerToProvProtokoll_A_fkey" FOREIGN KEY ("A") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CustomerToProvProtokoll" ADD CONSTRAINT "_CustomerToProvProtokoll_B_fkey" FOREIGN KEY ("B") REFERENCES "ProvProtokoll"("id") ON DELETE CASCADE ON UPDATE CASCADE;
