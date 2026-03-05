/*
  Warnings:

  - Added the required column `content` to the `reelComment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `reelComment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "reelComment" ADD COLUMN     "content" TEXT NOT NULL,
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
