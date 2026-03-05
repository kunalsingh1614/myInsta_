-- AlterTable
ALTER TABLE "User" ADD COLUMN     "resetOpt" TEXT,
ADD COLUMN     "resetOtpExpiry" TIMESTAMP(3);
