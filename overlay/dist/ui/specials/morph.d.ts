//#region src/ui/specials/morph.d.ts
/** The one view-transition name the morph uses; held by exactly one element at a time. */
export declare const MORPH_NAME = "overlay-lightbox-morph";
/** Marks the lightbox's current image: the element the thumbnail morphs into. */
export declare const MORPH_TARGET_ATTRIBUTE = "data-lightbox-image";
/** How long the update waits for the lightbox image (and its pixels) before letting the transition run anyway. */
export declare const MORPH_WAIT_MS = 600;
/** Whether the browser has the View Transitions API (`document.startViewTransition`); without it the lightbox only fades. */
export declare function supportsViewTransitions(): boolean;
/**
 * Run `update` (open the lightbox at the clicked item) as a morph from `from`
 * (the thumbnail) into the lightbox image. Resolves when the transition (or the
 * plain update) is done. Never throws for an unsupported browser: it degrades.
 */
export declare function morphOpen(from: Element | null, update: () => void): Promise<void>;
//#endregion