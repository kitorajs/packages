//#region src/dom/carousel.d.ts
/** Scrolls `track` so the first slide of `page` sits at its start (smooth unless reduced motion). */
export declare function scrollTrackToPage(track: HTMLElement, page: number, perView: number): void;
/** The page `track` currently shows, for `pages` pages separated by `gap` px. */
export declare function trackPage(track: HTMLElement, gap: number, pages: number): number;
//#endregion