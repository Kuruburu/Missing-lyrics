import axios, { AxiosError, type AxiosInstance } from "axios";

/**
 * Genius API client (https://docs.genius.com).
 *
 * Server-side only — it reads GENIUS_CLIENT_ID / GENIUS_CLIENT_SECRET and must
 * never be imported into a Client Component.
 *
 * Auth: every request carries `Authorization: Bearer <token>`. The token is
 * either GENIUS_ACCESS_TOKEN (a client access token generated on the API
 * Clients page) or, when that is unset, one obtained from the
 * client-credentials grant with the client id/secret. Client access tokens are
 * read-only and cannot be used for endpoints that require a scope
 * (`GET /account`, annotation writes, voting) — those need a user token, which
 * you can pass per call via `accessToken`.
 */

const GENIUS_API_URL = "https://api.genius.com";

/** Text format for annotation/description bodies. */
export type TextFormat = "dom" | "plain" | "html";

export interface GeniusEnvelope<T> {
  meta: { status: number; message?: string };
  response: T;
}

export interface GeniusArtist {
  id: number;
  name: string;
  url: string;
  image_url: string;
  header_image_url: string;
  is_verified: boolean;
  is_meme_verified: boolean;
  iq?: number;
}

export interface GeniusSongStats {
  hot: boolean;
  unreviewed_annotations: number;
  pageviews?: number;
  accepted_annotations?: number;
  contributors?: number;
  concurrents?: number;
}

/** Song shape returned by search hits and artist song lists. */
export interface GeniusSongBrief {
  id: number;
  title: string;
  title_with_featured: string;
  full_title: string;
  artist_names: string;
  primary_artist: GeniusArtist;
  url: string;
  path: string;
  song_art_image_url: string;
  song_art_image_thumbnail_url: string;
  header_image_url: string;
  header_image_thumbnail_url: string;
  release_date_for_display: string | null;
  release_date_components: {
    year: number | null;
    month: number | null;
    day: number | null;
  } | null;
  lyrics_state: string;
  annotation_count: number;
  pyongs_count: number | null;
  stats: GeniusSongStats;
}

/** Fuller song shape returned by `GET /songs/:id`. */
export interface GeniusSong extends GeniusSongBrief {
  album: {
    id: number;
    name: string;
    full_title: string;
    url: string;
    cover_art_url: string;
    artist: GeniusArtist;
  } | null;
  description?: { plain?: string; html?: string; dom?: unknown };
  embed_content: string;
  recording_location: string | null;
  release_date: string | null;
  featured_artists: GeniusArtist[];
  producer_artists: GeniusArtist[];
  writer_artists: GeniusArtist[];
  media: { provider: string; type: string; url: string; native_uri?: string }[];
  song_relationships: {
    relationship_type: string;
    type: string;
    songs: GeniusSongBrief[];
  }[];
}

export interface GeniusSearchResponse {
  hits: { type: string; index: string; result: GeniusSongBrief }[];
}

export interface GeniusAnnotation {
  id: number;
  url: string;
  state: string;
  votes_total: number;
  verified: boolean;
  body: { plain?: string; html?: string; dom?: unknown };
  authors: {
    attribution: number;
    user: GeniusUser;
    pinned_role: string | null;
  }[];
}

export interface GeniusReferent {
  id: number;
  song_id: number | null;
  fragment: string;
  url: string;
  annotator_id: number;
  annotator_login: string;
  annotatable: {
    id: number;
    type: string;
    title: string;
    url: string;
    api_path: string;
  };
  range: { content: string };
  annotations: GeniusAnnotation[];
}

export interface GeniusWebPage {
  id: number;
  url: string;
  domain: string;
  title: string;
  normalized_url: string;
  share_url: string;
  annotation_count: number;
}

export interface GeniusUser {
  id: number;
  login: string;
  name: string;
  url: string;
  avatar?: Record<string, { url: string }>;
  iq?: number;
  role_for_display?: string | null;
}

/** Error thrown for any non-2xx response or transport failure. */
export class GeniusApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly path?: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "GeniusApiError";
  }
}

/**
 * Cached client-credentials token. Kept on `globalThis` so Next.js dev HMR
 * doesn't re-fetch a token on every reload (same trick as lib/prisma.ts).
 */
const globalForGenius = global as unknown as {
  geniusToken?: Promise<string>;
};

async function fetchClientCredentialsToken(): Promise<string> {
  const clientId = process.env.GENIUS_CLIENT_ID;
  const clientSecret = process.env.GENIUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new GeniusApiError(
      "Missing Genius credentials: set GENIUS_ACCESS_TOKEN, or GENIUS_CLIENT_ID and GENIUS_CLIENT_SECRET.",
    );
  }

  try {
    const { data } = await axios.post<{ access_token: string }>(
      `${GENIUS_API_URL}/oauth/token`,
      new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );

    if (!data?.access_token) {
      throw new GeniusApiError(
        "Genius token response contained no access_token",
      );
    }
    return data.access_token;
  } catch (error) {
    if (error instanceof GeniusApiError) throw error;
    throw toGeniusError(error, "/oauth/token");
  }
}

function getAccessToken(): Promise<string> {
  const staticToken = process.env.GENIUS_ACCESS_TOKEN;
  if (staticToken) return Promise.resolve(staticToken);

  // Cache the promise, not the value, so concurrent callers share one request.
  // Drop it on failure so the next call retries.
  globalForGenius.geniusToken ??= fetchClientCredentialsToken().catch(
    (error) => {
      globalForGenius.geniusToken = undefined;
      throw error;
    },
  );

  return globalForGenius.geniusToken;
}

function toGeniusError(error: unknown, path: string): GeniusApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<Partial<GeniusEnvelope<unknown>>>;
    const status = axiosError.response?.status;
    const apiMessage = axiosError.response?.data?.meta?.message;
    return new GeniusApiError(
      `Genius API ${path} failed${status ? ` with ${status}` : ""}: ${apiMessage ?? axiosError.message}`,
      status,
      path,
      error,
    );
  }
  return new GeniusApiError(
    `Genius API ${path} failed`,
    undefined,
    path,
    error,
  );
}

export const geniusClient: AxiosInstance = axios.create({
  baseURL: GENIUS_API_URL,
  timeout: 10_000,
  headers: { Accept: "application/json" },
});

geniusClient.interceptors.request.use(async (config) => {
  // A per-call token (e.g. a user's OAuth token) wins over the app token.
  if (!config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${await getAccessToken()}`;
  }
  return config;
});

interface RequestOptions {
  /** User access token to use instead of the app-level client token. */
  accessToken?: string;
  signal?: AbortSignal;
}

/** Issues a GET and unwraps the `{ meta, response }` envelope. */
async function get<T>(
  path: string,
  params: Record<string, unknown> = {},
  { accessToken, signal }: RequestOptions = {},
): Promise<T> {
  try {
    const { data } = await geniusClient.get<GeniusEnvelope<T>>(path, {
      params,
      signal,
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    });
    return data.response;
  } catch (error) {
    throw toGeniusError(error, path);
  }
}

/** `GET /search` — search songs hosted on Genius. */
export function searchSongs(
  q: string,
  options: RequestOptions & { page?: number; perPage?: number } = {},
) {
  const { page, perPage, ...request } = options;
  return get<GeniusSearchResponse>(
    "/search",
    { q, page, per_page: perPage },
    request,
  );
}

/** `GET /songs/:id` — full data for one song (no lyrics; the API never returns them). */
export function getSong(
  id: number | string,
  options: RequestOptions & { textFormat?: TextFormat | TextFormat[] } = {},
) {
  const { textFormat, ...request } = options;
  return get<{ song: GeniusSong }>(
    `/songs/${id}`,
    { text_format: joinFormats(textFormat) },
    request,
  ).then((response) => response.song);
}

/** `GET /artists/:id` */
export function getArtist(
  id: number | string,
  options: RequestOptions & { textFormat?: TextFormat | TextFormat[] } = {},
) {
  const { textFormat, ...request } = options;
  return get<{ artist: GeniusArtist }>(
    `/artists/${id}`,
    { text_format: joinFormats(textFormat) },
    request,
  ).then((response) => response.artist);
}

/** `GET /artists/:id/songs` — 20 per page by default. */
export function getArtistSongs(
  id: number | string,
  options: RequestOptions & {
    sort?: "title" | "popularity";
    page?: number;
    perPage?: number;
  } = {},
) {
  const { sort, page, perPage, ...request } = options;
  return get<{ songs: GeniusSongBrief[]; next_page: number | null }>(
    `/artists/${id}/songs`,
    { sort, page, per_page: perPage },
    request,
  );
}

/**
 * `GET /referents` — referents for a song, web page, or annotator.
 * Pass only one of `songId` and `webPageId`.
 */
export function getReferents(
  options: RequestOptions & {
    songId?: number | string;
    webPageId?: number | string;
    createdById?: number | string;
    textFormat?: TextFormat | TextFormat[];
    page?: number;
    perPage?: number;
  },
) {
  const {
    songId,
    webPageId,
    createdById,
    textFormat,
    page,
    perPage,
    ...request
  } = options;
  return get<{ referents: GeniusReferent[] }>(
    "/referents",
    {
      song_id: songId,
      web_page_id: webPageId,
      created_by_id: createdById,
      text_format: joinFormats(textFormat),
      page,
      per_page: perPage,
    },
    request,
  ).then((response) => response.referents);
}

/** `GET /annotations/:id` */
export function getAnnotation(
  id: number | string,
  options: RequestOptions & { textFormat?: TextFormat | TextFormat[] } = {},
) {
  const { textFormat, ...request } = options;
  return get<{ annotation: GeniusAnnotation }>(
    `/annotations/${id}`,
    { text_format: joinFormats(textFormat) },
    request,
  ).then((response) => response.annotation);
}

/**
 * `GET /web_pages/lookup` — only returns data for pages with at least one
 * annotation. Supply as many URL variants as you have.
 */
export function lookupWebPage(
  urls: { rawAnnotatableUrl?: string; canonicalUrl?: string; ogUrl?: string },
  options: RequestOptions = {},
) {
  return get<{ web_page: GeniusWebPage }>(
    "/web_pages/lookup",
    {
      raw_annotatable_url: urls.rawAnnotatableUrl,
      canonical_url: urls.canonicalUrl,
      og_url: urls.ogUrl,
    },
    options,
  ).then((response) => response.web_page);
}

/**
 * `GET /account` — requires a *user* access token with the `me` scope; the
 * app-level client token will not work here.
 */
export function getAccount(
  options: RequestOptions & { textFormat?: TextFormat | TextFormat[] } & {
    accessToken: string;
  },
) {
  const { textFormat, ...request } = options;
  return get<{ user: GeniusUser }>(
    "/account",
    { text_format: joinFormats(textFormat) },
    request,
  ).then((response) => response.user);
}

function joinFormats(format?: TextFormat | TextFormat[]) {
  if (!format) return undefined;
  return Array.isArray(format) ? format.join(",") : format;
}

const options = {
  // apiKey: process.env.,
  title: "Posthumous Forgiveness",
  artist: "Tame Impala",
  optimizeQuery: true,
};
// 13434563

export const getSongById = () => {
  // getSong
};
function stripBidiMarks(str: string) {
  return str.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "");
}

export default geniusClient;
