//#region src/keyboard/announce.d.ts
/** Marks the region, for tests and for a host that wants to style or move it. */
export declare const ANNOUNCER_ATTR = "data-windows-announcer";
/**
 * A polite announcer bound to `doc`. Repeating the same text still speaks: the
 * region is cleared first and filled on the next frame, so screen readers see a
 * change every time.
 */
export declare function createPoliteAnnouncer(doc: Document): (message: string) => void;
//#endregion