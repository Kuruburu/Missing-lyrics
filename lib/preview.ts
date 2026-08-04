import type { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";

/**
 * Reading songs and bundles for the preview screens.
 *
 * Unlike lib/game.ts, this deliberately ships the answers to the client: a
 * preview exists to be read, and toggling the gaps off has to reveal the words
 * without another round trip. Anything a preview page loads is therefore
 * readable in the page source — which is fine here, and is exactly why the
 * game builds its rounds through `buildRounds` instead.
 */

export interface SongPreview {
  id: string;
  title: string;
  artist: string;
  imageUrl: string | null;
  /** Full lyrics, still carrying {{n}} where the words were. */
  lyrics: string;
  /** The word behind every {{n}}, keyed by index. */
  answers: Record<number, string>;
}

export interface BundlePreview {
  id: string;
  name: string;
  description: string | null;
  /** In playing order. */
  songs: SongPreview[];
}

const songShape = {
  id: true,
  title: true,
  artist: true,
  thumbnailUrl: true,
  lyrics: true,
  blanks: { select: { index: true, answer: true } },
} satisfies Prisma.SongSelect;

type SongRow = Prisma.SongGetPayload<{ select: typeof songShape }>;

function toSongPreview(song: SongRow): SongPreview {
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    imageUrl: song.thumbnailUrl,
    lyrics: song.lyrics,
    answers: Object.fromEntries(song.blanks.map((blank) => [blank.index, blank.answer])),
  };
}

/** Null when there is no such song — the page turns that into a 404. */
export async function getSongPreview(songId: string): Promise<SongPreview | null> {
  const song = await prisma.song.findUnique({ where: { id: songId }, select: songShape });
  return song ? toSongPreview(song) : null;
}

export async function getBundlePreview(bundleId: string): Promise<BundlePreview | null> {
  const bundle = await prisma.bundle.findUnique({
    where: { id: bundleId },
    select: {
      id: true,
      name: true,
      description: true,
      songs: {
        orderBy: { order: "asc" },
        select: { song: { select: songShape } },
      },
    },
  });

  if (!bundle) return null;

  return {
    id: bundle.id,
    name: bundle.name,
    description: bundle.description,
    songs: bundle.songs.map((entry) => toSongPreview(entry.song)),
  };
}
