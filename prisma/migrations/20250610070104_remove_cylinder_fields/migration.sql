-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'CYLINDER';

-- CreateTable
CREATE TABLE "Cylinder" (
    "id" TEXT NOT NULL,
    "kundName" TEXT NOT NULL,
    "littroNumber" TEXT NOT NULL,
    "cylinderDatum" TIMESTAMP(3) NOT NULL,
    "uploadedImages" TEXT[],
    "imageFiles" TEXT[],
    "userId" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cylinder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Cylinder_userId_idx" ON "Cylinder"("userId");

-- CreateIndex
CREATE INDEX "Cylinder_littroNumber_idx" ON "Cylinder"("littroNumber");

-- CreateIndex
CREATE INDEX "Cylinder_cylinderDatum_idx" ON "Cylinder"("cylinderDatum");

-- AddForeignKey
ALTER TABLE "Cylinder" ADD CONSTRAINT "Cylinder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
