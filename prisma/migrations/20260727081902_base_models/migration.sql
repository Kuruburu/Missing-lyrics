-- CreateEnum
CREATE TYPE "PlayStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'ABANDONED');

-- CreateTable
CREATE TABLE "songs" (
    "id" TEXT NOT NULL,
    "genius_id" INTEGER,
    "title" TEXT NOT NULL,
    "artist" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "genius_url" TEXT,
    "lyrics" TEXT NOT NULL,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "songs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blanks" (
    "id" TEXT NOT NULL,
    "song_id" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "answer" TEXT NOT NULL,
    "section" TEXT,

    CONSTRAINT "blanks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bundles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bundles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bundle_songs" (
    "id" TEXT NOT NULL,
    "bundle_id" TEXT NOT NULL,
    "song_id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "bundle_songs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "songs_genius_id_key" ON "songs"("genius_id");

-- CreateIndex
CREATE UNIQUE INDEX "blanks_song_id_index_key" ON "blanks"("song_id", "index");

-- CreateIndex
CREATE UNIQUE INDEX "bundle_songs_bundle_id_song_id_key" ON "bundle_songs"("bundle_id", "song_id");

-- CreateIndex
CREATE UNIQUE INDEX "bundle_songs_bundle_id_order_key" ON "bundle_songs"("bundle_id", "order");

-- AddForeignKey
ALTER TABLE "songs" ADD CONSTRAINT "songs_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blanks" ADD CONSTRAINT "blanks_song_id_fkey" FOREIGN KEY ("song_id") REFERENCES "songs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bundles" ADD CONSTRAINT "bundles_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bundle_songs" ADD CONSTRAINT "bundle_songs_bundle_id_fkey" FOREIGN KEY ("bundle_id") REFERENCES "bundles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bundle_songs" ADD CONSTRAINT "bundle_songs_song_id_fkey" FOREIGN KEY ("song_id") REFERENCES "songs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
