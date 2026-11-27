//#region src/dom/scroll-lock.d.ts
/** Set on <html> while the lock is applied: a hook for CSS and for tests. */
export declare const SCROLL_LOCK_ATTRIBUTE = "data-scroll-locked";
/** True on iPhone, iPad (including iPadOS, which reports as a Mac with touch) and iPod. */
export declare function isIOS(win: Window): boolean;
/**
 * Locks the page scroll of the document `reference` belongs to (default: the global document) and
 * returns the release. Each call is one hold: the page stays locked until every hold is released.
 */
export declare function lockScroll(reference?: Element | Document | null): () => void;
/** How many holds the document has right now (the lock is applied while this is above 0, or until the pending unlock runs). */
export declare function scrollLockCount(doc?: Document): number;
//#endregion