import { TocHeading, TocNode } from "../core/toc.js";
import { RefObject } from "react";
//#region src/react/toc.d.ts
/** Where the headings live: a ref, the element itself, or a CSS selector for it. */
export type TocContainer = RefObject<Element | null> | Element | string | null;
/** Where the table of contents reads its headings, how the spy measures, and the active heading, controlled or uncontrolled. */
export interface TableOfContentsOptions {
  /** The headings to list, when the host has them already (from a CMS, MDX's export); otherwise they are read from `container`. */
  readonly headings?: readonly TocHeading[];
  /** Where to read headings from (and what the spy watches); default the whole document when `headings` is not given. */
  readonly container?: TocContainer;
  /** Which elements are headings. @default "h2, h3" */
  readonly selector?: string;
  /** Deepest nesting shown (1 = top level only). Default every level. */
  readonly maxDepth?: number;
  /** The scrolling element the spy measures against and a link scrolls (only it, never the page around it); default the viewport. */
  readonly scrollRoot?: TocContainer;
  /** Px hidden at the top of the scroll area (a sticky header), so a heading under it does not count as read. @default 0 */
  readonly offset?: number;
  /** Controlled active heading id (`null` = none). */
  readonly activeId?: string | null;
  /** The active heading id when uncontrolled, until the spy reports one. @default null */
  readonly defaultActiveId?: string | null;
  /** Called when the spy or a link moves the active heading, with its id (`null` = none). */
  readonly onActiveChange?: (id: string | null) => void;
  /** Whether to scroll smoothly to a heading (always a jump under reduced motion). @default true */
  readonly smooth?: boolean;
  /** Whether to put `#id` in the address bar on navigate (replacing the entry, not pushing one). @default true */
  readonly updateHash?: boolean;
}
/** What {@link useTableOfContents} returns: the headings, nested and flat, the active id and `navigate`. */
export interface TableOfContentsState {
  /** The headings in document order, as given or read from the container. */
  readonly headings: readonly TocHeading[];
  /** The headings nested by level. */
  readonly tree: readonly TocNode[];
  /** Every node in document order. */
  readonly flat: readonly TocNode[];
  /** The heading the reader is in, or `null` before the first. */
  readonly activeId: string | null;
  /** What following the link to `id` does (see the file header). */
  readonly navigate: (id: string) => void;
}
/** See the file header. */
export declare function useTableOfContents({ headings: given, container, selector, maxDepth, scrollRoot, offset, activeId: activeProp, defaultActiveId, onActiveChange, smooth, updateHash }?: TableOfContentsOptions): TableOfContentsState;
//#endregion