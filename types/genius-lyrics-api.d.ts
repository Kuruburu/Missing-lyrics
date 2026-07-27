/**
 * Hand-written types for genius-lyrics-api@3.2.1, which ships no declarations
 * and has no @types package on DefinitelyTyped.
 *
 * Written against the package source (lib/*.js). If you bump the version,
 * re-check those files — nothing here is enforced by the package itself.
 *
 * Note: the library rejects with plain *strings* ("No id was provided",
 * '"apiKey" property is missing from options', …), not Error objects, so
 * `catch (e)` gives you a string in those cases.
 */
declare module "genius-lyrics-api" {
  export interface GeniusOptions {
    /** A Genius API access token (sent as `Bearer <apiKey>`), not a client id. */
    apiKey: string;
    title: string;
    artist: string;
    /** Strips "(feat. …)", bracketed suffixes etc. from the search query. */
    optimizeQuery?: boolean;
    /** Send the token in the Authorization header instead of a query param. */
    authHeader?: boolean;
  }

  /** One entry from `searchSong`. */
  export interface GeniusSearchResult {
    id: number;
    /** Genius's `full_title`, e.g. "HUMBLE. by Kendrick Lamar". */
    title: string;
    albumArt: string;
    url: string;
  }

  /** What `getSong` / `getSongById` resolve to. */
  export interface GeniusSongResult {
    id: number;
    title: string;
    url: string;
    /** null when the page has no scrapable lyrics container. */
    lyrics: string | null;
    albumArt: string;
  }

  /**
   * Lyrics for a song. Accepts either search options or a Genius song URL.
   * Resolves null when the song isn't found or the page has no lyrics.
   */
  export function getLyrics(
    options: GeniusOptions | string,
  ): Promise<string | null>;

  /** Album art URL for the top search hit, or null if there are no hits. */
  export function getAlbumArt(options: GeniusOptions): Promise<string | null>;

  /** Top search hit with its scraped lyrics, or null if there are no hits. */
  export function getSong(
    options: GeniusOptions,
  ): Promise<GeniusSongResult | null>;

  /** All search hits, or null if there are none. */
  export function searchSong(
    options: GeniusOptions,
  ): Promise<GeniusSearchResult[] | null>;

  /** Look a song up directly by its Genius id. Throws if id/apiKey are absent. */
  export function getSongById(
    id: number | string,
    apiKey: string,
  ): Promise<GeniusSongResult>;
}
