-- AlterTable
ALTER TABLE "bundles" ADD COLUMN     "search_text" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "songs" ADD COLUMN     "search_text" TEXT NOT NULL DEFAULT '';
