import type { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { queryWords } from "@/lib/search";

/** The two things the library shelf can list. */
export type LibraryMode = "bundles" | "songs";

/**
 * A bundle or a song flattened into what a shelf card needs. Kept
 * serialisable so the server page can hand it to the client shelf directly.
 */
export interface LibraryItem {
  id: string;
  title: string;
  imageUrl: string | null;
  description: string | null;
  /** Bundles only — songs use `artist` for their meta line. */
  songCount: number | null;
  /** Songs only. */
  artist: string | null;
}

export type Library = Record<LibraryMode, LibraryItem[]>;

/** How many rows a shelf or a set of search results holds. */
const LIBRARY_LIMIT = 24;

/** Everything a bundle row needs to become a LibraryItem. */
const bundleShape = {
  _count: { select: { songs: true } },
  // First song in the bundle doubles as its cover art.
  songs: {
    orderBy: { order: "asc" },
    take: 1,
    select: { song: { select: { thumbnailUrl: true } } },
  },
} satisfies Prisma.BundleInclude;

const songShape = {
  id: true,
  title: true,
  artist: true,
  thumbnailUrl: true,
} satisfies Prisma.SongSelect;

type BundleRow = Prisma.BundleGetPayload<{ include: typeof bundleShape }>;
type SongRow = Prisma.SongGetPayload<{ select: typeof songShape }>;

function toBundleItem(bundle: BundleRow): LibraryItem {
  return {
    id: bundle.id,
    title: bundle.name,
    imageUrl: bundle.songs[0]?.song.thumbnailUrl ?? null,
    description: bundle.description,
    songCount: bundle._count.songs,
    artist: null,
  };
}

function toSongItem(song: SongRow): LibraryItem {
  return {
    id: song.id,
    title: song.title,
    imageUrl: song.thumbnailUrl,
    description: null,
    songCount: null,
    artist: song.artist,
  };
}

/**
 * Every word of the query has to appear in the row's `searchText`, which holds
 * the row's title/artist folded to lower case without diacritics — the same
 * folding `queryWords` applies here. That is what lets "pokaz" find "Pokaż"
 * without the unaccent extension.
 */
function searchTextFilter(query: string) {
  return {
    AND: queryWords(query).map((word) => ({
      searchText: { contains: word },
    })),
  };
}

/**
 * Loads the shelf contents. Never throws: the start screen is mostly static
 * chrome, so an unreachable database degrades to empty shelves rather than an
 * error page.
 */
export async function getLibrary(): Promise<Library> {
  try {
    const [bundles, songs] = await Promise.all([
      prisma.bundle.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        take: LIBRARY_LIMIT,
        include: bundleShape,
      }),
      prisma.song.findMany({
        orderBy: { createdAt: "desc" },
        take: LIBRARY_LIMIT,
        select: songShape,
      }),
    ]);

    return { bundles: bundles.map(toBundleItem), songs: songs.map(toSongItem) };
  } catch (error) {
    console.error("Failed to load the library shelf", error);
    return { bundles: [], songs: [] };
  }
}

/**
 * Searches one side of the library in the database, so results are not limited
 * to the rows the page happened to load. An empty query gives the same list
 * `getLibrary` would.
 */
export async function searchLibrary(mode: LibraryMode, query: string): Promise<LibraryItem[]> {
  const filter = searchTextFilter(query);

  try {
    if (mode === "bundles") {
      const bundles = await prisma.bundle.findMany({
        where: { isPublished: true, ...filter },
        orderBy: { createdAt: "desc" },
        take: LIBRARY_LIMIT,
        include: bundleShape,
      });
      return bundles.map(toBundleItem);
    }

    const songs = await prisma.song.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
      take: LIBRARY_LIMIT,
      select: songShape,
    });
    return songs.map(toSongItem);
  } catch (error) {
    console.error("Library search failed", error);
    return [];
  }
}
