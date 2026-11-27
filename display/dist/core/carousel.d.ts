//#region src/core/carousel.d.ts
/** Pages for `count` slides shown `perView` at a time, stepping one page = `perView` slides. */
export declare function pageCount(count: number, perView: number): number;
/** The page `delta` steps from `page`; wraps with `loop`, else clamps to the ends. */
export declare function stepPage(page: number, delta: number, pages: number, loop: boolean): number;
/**
 * The page a scroll position shows: the nearest of the page start offsets.
 * `scrollStart` is the logical start (positive in RTL too). The last page snaps
 * to the end of the track, so a scroll within a pixel of the max is the last page.
 */
export declare function pageAt(scrollStart: number, pageWidth: number, pages: number, maxScroll: number): number;
//#endregion