/*
  Warnings:

  - You are about to drop the column `resetOpt` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "resetOpt",
ADD COLUMN     "resetOtp" TEXT;
