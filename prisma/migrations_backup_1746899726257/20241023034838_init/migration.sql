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
    "tilsatsmedel" TEXT NOT NULL,
    "testingType" TEXT[],
    "cementType" TEXT NOT NULL,
    "recipientEmail" TEXT NOT NULL,
    "signatureUrl" TEXT NOT NULL,
    "lass1" JSONB NOT NULL,
    "lass2" JSONB,
    "lass3" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProvProtokoll_pkey" PRIMARY KEY ("id")
);
