/*
  Warnings:

  - A unique constraint covering the columns `[orderNumber]` on the table `ProvProtokoll` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ProvProtokoll_orderNumber_key" ON "ProvProtokoll"("orderNumber");
