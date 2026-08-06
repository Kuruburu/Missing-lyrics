/**
 * Narrows a `?next=` parameter down to somewhere on this site.
 *
 * The value comes from the URL bar, so without this a link to
 * `/login?next=https://elsewhere.example` would bounce a freshly signed-in user
 * off the site — with their guard down, having just typed a password. The
 * leading `//` check is the one that is easy to miss: `//elsewhere.example` is a
 * protocol-relative URL that `startsWith("/")` happily lets through.
 */
export function safeRedirect(next: string | null | undefined): string {
  return next?.startsWith("/") && !next.startsWith("//") ? next : "/";
}
