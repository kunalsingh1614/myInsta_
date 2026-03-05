/*
  Warnings:

  - Made the column `postId` on table `Like` required. This step will fail if there are existing NULL values in that column.
  - Made the column `reelId` on table `reelLike` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Like" ALTER COLUMN "postId" SET NOT NULL;

-- AlterTable
ALTER TABLE "reelLike" ALTER COLUMN "reelId" SET NOT NULL;
