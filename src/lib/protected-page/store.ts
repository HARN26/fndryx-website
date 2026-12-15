// Reads the protected page file from the private Vercel Blob store.
//
// - The store is created as Private, so the file has no public address: a
//   request for it without the store's credentials is refused.
// - The site reads it with Vercel's short-lived OIDC token for this request
//   (never a permanent key) and the store ID that Vercel adds when the store is
//   connected to the project. It never creates a signed or time-limited link.
// - useCache: false reads the current file every time, so replacing or deleting
//   it takes effect at once.

import { get } from "@vercel/blob";
import { getVercelOidcTokenSync } from "@vercel/oidc";

// The one file this page serves. Upload it under exactly this name.
export const PAGE_FILE_NAME = "protected-page.html";

export type StoreRead =
  | { kind: "found"; stream: ReadableStream<Uint8Array> }
  | { kind: "missing" }
  | { kind: "error" };

export function storeId(): string | null {
  const id = process.env.BLOB_STORE_ID?.trim();
  return id ? id : null;
}

export async function readPageFile(): Promise<StoreRead> {
  const id = storeId();
  if (!id) return { kind: "error" };
  let oidcToken: string;
  try {
    oidcToken = getVercelOidcTokenSync();
  } catch {
    return { kind: "error" };
  }
  try {
    const result = await get(PAGE_FILE_NAME, {
      access: "private",
      useCache: false,
      storeId: id,
      oidcToken,
    });
    if (!result || result.statusCode !== 200 || !result.stream) return { kind: "missing" };
    return { kind: "found", stream: result.stream };
  } catch {
    return { kind: "error" };
  }
}
