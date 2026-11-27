import { SidebarStorage } from "../core/persist.js";
//#region src/dom/storage.d.ts
/** Cookie lifetime, seconds: a year, like shadcn's sidebar cookie. */
export declare const COOKIE_MAX_AGE_S: number;
/** `localStorage`, or nothing when it is absent (the server) or blocked. */
export declare function localStorageAdapter(storage?: Storage | null): SidebarStorage;
/** A map in memory; `seed` pre-fills it. */
export declare function memoryStorage(seed?: Readonly<Record<string, string>>): SidebarStorage & {
  readonly entries: () => ReadonlyMap<string, string>;
};
/** Options for `cookieStorage`. */
export interface CookieStorageOptions {
  /** The `document` to read and write; default the global one (absent on the server). */
  readonly document?: Pick<Document, "cookie"> | null;
  /** The raw `Cookie` header on the server, so the first render reads the saved state. */
  readonly header?: string;
  readonly maxAgeSeconds?: number;
  readonly path?: string;
}
/** One cookie per key, URI-encoded; reads `header` when there is no document. */
export declare function cookieStorage(options?: CookieStorageOptions): SidebarStorage;
//#endregion