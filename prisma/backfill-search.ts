import "dotenv/config";
import prisma from "../lib/prisma";
import { buildSearchText } from "../lib/search";

/**
 * Rebuilds `searchText` on every song and bundle.
 *
 * Needed after adding the column to a database that already has rows, and any
 * time `normalizeForSearch` changes — a row is only findable by the string the
 * current normalizer produces.
 *
 * Run with `pnpm db:backfill-search`.
 */
async function main() {
  const songs = await prisma.song.findMany({ select: { id: true, title: true, artist: true } });

  for (const song of songs) {
    await prisma.song.update({
      where: { id: song.id },
      data: { searchText: buildSearchText(song.title, song.artist) },
    });
  }

  const bundles = await prisma.bundle.findMany({ select: { id: true, name: true, description: true } });

  for (const bundle of bundles) {
    await prisma.bundle.update({
      where: { id: bundle.id },
      data: { searchText: buildSearchText(bundle.name, bundle.description) },
    });
  }

  console.log(`Rebuilt searchText for ${songs.length} songs and ${bundles.length} bundles.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
