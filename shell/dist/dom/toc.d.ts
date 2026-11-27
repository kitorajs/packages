import { TocHeading, TocHeadingPosition } from "../core/toc.js";
//#region src/dom/toc.d.ts
/** The headings a contents list reads by default: second- and third-level headings (the page's `h1` is its title, not a section). */
export declare const DEFAULT_TOC_SELECTOR = "h2, h3";
/** Opts a heading out of every table of contents: `<h2 data-toc-ignore>`. */
export declare const TOC_IGNORE_ATTRIBUTE = "data-toc-ignore";
/**
 * The headings under `container` matching `selector`, in document order. A heading without an id is given one from its text (deduplicated with a
 * `-2`, `-3` suffix) so its link has a target; pass `assignIds: false` to skip those headings instead. Headings marked `data-toc-ignore` are skipped.
 * The label is the heading's `data-toc-label` when set (a shorter name for the list), else its text.
 */
export declare function collectHeadings(container: ParentNode, selector?: string, assignIds?: boolean): {
  readonly headings: TocHeading[];
  readonly elements: HTMLElement[];
};
/** Where {@link observeHeadings} measures and how tall its reading band is. */
export interface HeadingSpyOptions {
  /** The scrolling element; null means the viewport. @default null */
  readonly root?: Element | null;
  /** Px hidden at the top (a sticky header): the band starts below it. @default 0 */
  readonly offset?: number;
  /** How far down the viewport the reading band reaches, as a fraction of its height (the top third is "where the reader is"). @default 0.35 */
  readonly band?: number;
}
/** Default height of the reading band, as a fraction of the scroll area. */
export declare const DEFAULT_TOC_BAND = 0.35;
/**
 * Observes `elements` and reports every heading's position (`above`, `in` or `below` the reading band) whenever one changes. Returns the stop
 * function. Where IntersectionObserver is missing (an old engine, a test DOM), it reports nothing and the list simply shows no active entry.
 */
export declare function observeHeadings(elements: readonly HTMLElement[], onChange: (positions: ReadonlyMap<string, TocHeadingPosition>) => void, options?: HeadingSpyOptions): () => void;
/** Whether the reader asked for less motion; a smooth scroll becomes a jump then. */
export declare function prefersReducedMotion(): boolean;
/**
 * Scrolls `id`'s heading to the top of its scroll area (smoothly unless the reader prefers reduced motion) and moves focus to it without a second
 * scroll, as following an in-page link does, so the next Tab continues from the section. A heading that is not focusable gets `tabindex="-1"`.
 * Given `root` (the scrolling box the headings live in), only that box scrolls: the page around it stays where it is. Without one the heading
 * is scrolled into view, which moves every scrolling ancestor, the window included. Returns false when there is no such element.
 */
export declare function scrollToHeading(doc: Document, id: string, smooth?: boolean, root?: Element | null): boolean;
//#endregion