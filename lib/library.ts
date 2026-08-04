import prisma from "@/lib/prisma";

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

/** How many cards the shelf shows before you have to open the full browser. */
const SHELF_LIMIT = 12;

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
        take: SHELF_LIMIT,
        include: {
          _count: { select: { songs: true } },
          // First song in the bundle doubles as its cover art.
          songs: {
            orderBy: { order: "asc" },
            take: 1,
            select: { song: { select: { thumbnailUrl: true } } },
          },
        },
      }),
      prisma.song.findMany({
        orderBy: { createdAt: "desc" },
        take: SHELF_LIMIT,
        select: { id: true, title: true, artist: true, thumbnailUrl: true },
      }),
    ]);

    return {
      bundles: bundles.map((bundle) => ({
        id: bundle.id,
        title: bundle.name,
        imageUrl: bundle.songs[0]?.song.thumbnailUrl ?? null,
        description: bundle.description,
        songCount: bundle._count.songs,
        artist: null,
      })),
      songs: songs.map((song) => ({
        id: song.id,
        title: song.title,
        imageUrl: song.thumbnailUrl,
        description: null,
        songCount: null,
        artist: song.artist,
      })),
    };
  } catch (error) {
    console.error("Failed to load the library shelf", error);
    return { bundles: [], songs: [] };
  }
}
