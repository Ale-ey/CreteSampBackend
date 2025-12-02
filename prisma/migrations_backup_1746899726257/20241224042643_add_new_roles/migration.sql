/*
  Warnings:

  - The values [USER] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'TESTER', 'LAB_WORKER');
ALTER TABLE "User" ALTER COLUMN "user_role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "user_role" TYPE "Role_new" USING ("user_role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "Role_old";
ALTER TABLE "User" ALTER COLUMN "user_role" SET DEFAULT 'TESTER';
COMMIT;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "user_role" SET DEFAULT 'TESTER';
