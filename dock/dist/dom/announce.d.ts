//#region src/dom/announce.d.ts
/** Marks the region, for tests and for hosts that move or style it. */
export declare const DOCK_ANNOUNCER_ATTR = "data-dock-announcer";
/** A polite announcer whose region lives in `host` (the dock's root element). */
export declare function createDockAnnouncer(host: () => Element | null): (message: string) => void;
//#endregion