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

    CONSTRAINT "CustomerEvent_pkey" PRIMARY KEY ("id")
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
CREATE TABLE "_CustomerToProvProtokoll" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Customer_kundNummer_key" ON "Customer"("kundNummer");

-- CreateIndex
CREATE UNIQUE INDEX "Arbetsplats_arbetsplatsNumber_key" ON "Arbetsplats"("arbetsplatsNumber");

-- CreateIndex
CREATE INDEX "Arbetsplats_kundId_idx" ON "Arbetsplats"("kundId");

-- CreateIndex
CREATE INDEX "CustomerEvent_eventDate_idx" ON "CustomerEvent"("eventDate");

-- CreateIndex
CREATE INDEX "CustomerEvent_userId_idx" ON "CustomerEvent"("userId");

-- CreateIndex
CREATE INDEX "CustomerEvent_kundId_idx" ON "CustomerEvent"("kundId");

-- CreateIndex
CREATE INDEX "LogisticsInfo_userId_idx" ON "LogisticsInfo"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LogisticsInfo_date_key" ON "LogisticsInfo"("date");

-- CreateIndex
CREATE UNIQUE INDEX "_CustomerToProvProtokoll_AB_unique" ON "_CustomerToProvProtokoll"("A", "B");

-- CreateIndex
CREATE INDEX "_CustomerToProvProtokoll_B_index" ON "_CustomerToProvProtokoll"("B");

-- AddForeignKey
ALTER TABLE "Arbetsplats" ADD CONSTRAINT "Arbetsplats_kundId_fkey" FOREIGN KEY ("kundId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerEvent" ADD CONSTRAINT "CustomerEvent_kundId_fkey" FOREIGN KEY ("kundId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerEvent" ADD CONSTRAINT "CustomerEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogisticsInfo" ADD CONSTRAINT "LogisticsInfo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CustomerToProvProtokoll" ADD CONSTRAINT "_CustomerToProvProtokoll_A_fkey" FOREIGN KEY ("A") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CustomerToProvProtokoll" ADD CONSTRAINT "_CustomerToProvProtokoll_B_fkey" FOREIGN KEY ("B") REFERENCES "ProvProtokoll"("id") ON DELETE CASCADE ON UPDATE CASCADE;
