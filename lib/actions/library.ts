"use server";

import { searchLibrary, type LibraryItem, type LibraryMode } from "@/lib/library";

/**
 * Server action wrapper around `searchLibrary`, so the picker can query the
 * database as the player types.
 *
 * This file may only export async functions — that is what "use server" means —
 * which is why it is separate from lib/library.ts.
 */
export async function searchLibraryAction(mode: LibraryMode, query: string): Promise<LibraryItem[]> {
  return searchLibrary(mode, query);
}
