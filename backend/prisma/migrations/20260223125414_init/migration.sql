/*
  Warnings:

  - You are about to drop the column `reelId` on the `Comment` table. All the data in the column will be lost.
  - You are about to drop the column `reelId` on the `Like` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,postId]` on the table `Comment` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Comment" DROP CONSTRAINT "Comment_reelId_fkey";

-- DropForeignKey
ALTER TABLE "Like" DROP CONSTRAINT "Like_reelId_fkey";

-- DropIndex
DROP INDEX "Comment_postId_idx";

-- DropIndex
DROP INDEX "Comment_reelId_idx";

-- DropIndex
DROP INDEX "Like_userId_reelId_key";

-- AlterTable
ALTER TABLE "Comment" DROP COLUMN "reelId";

-- AlterTable
ALTER TABLE "Like" DROP COLUMN "reelId";

-- CreateTable
CREATE TABLE "reelComment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reelId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reelComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reelLike" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reelId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reelLike_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "reelComment_userId_reelId_key" ON "reelComment"("userId", "reelId");

-- CreateIndex
CREATE UNIQUE INDEX "reelLike_userId_reelId_key" ON "reelLike"("userId", "reelId");

-- CreateIndex
CREATE UNIQUE INDEX "Comment_userId_postId_key" ON "Comment"("userId", "postId");

-- AddForeignKey
ALTER TABLE "reelComment" ADD CONSTRAINT "reelComment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reelComment" ADD CONSTRAINT "reelComment_reelId_fkey" FOREIGN KEY ("reelId") REFERENCES "Reel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reelLike" ADD CONSTRAINT "reelLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reelLike" ADD CONSTRAINT "reelLike_reelId_fkey" FOREIGN KEY ("reelId") REFERENCES "Reel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
