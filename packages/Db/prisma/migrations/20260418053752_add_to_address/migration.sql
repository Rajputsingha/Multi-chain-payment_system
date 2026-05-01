/*
  Warnings:

  - Added the required column `toAddress` to the `Payment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "toAddress" TEXT NOT NULL DEFAULT '';
