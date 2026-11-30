-- AlterTable
ALTER TABLE "devices" ADD COLUMN "elderlyName" VARCHAR(100),
ADD COLUMN "elderlyAge" INTEGER,
ADD COLUMN "elderlyRoom" VARCHAR(50),
ADD COLUMN "elderlyGender" VARCHAR(20),
ADD COLUMN "elderlyNotes" TEXT;
