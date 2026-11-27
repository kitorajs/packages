import { NavItem, NavSection } from "./model.js";
//#region src/core/match.d.ts
/** The path part of a location or href: no query, no hash, no trailing slash (except the root). */
export declare function normalizePath(path: string): string;
/** True when `pathname` matches segment pattern `pattern` (`:param` one segment, trailing `*` the rest). */
export declare function matchesPattern(pattern: string, pathname: string): boolean;
/** How well `item` matches `pathname`: null for no match, else a score (higher wins); see the file header. */
export declare function matchScore(item: NavItem<unknown>, pathname: string): number | null;
/** The active item for `pathname`, with its ancestors outermost first and its section; null when nothing matches. */
export interface ActiveMatch {
  readonly id: string;
  readonly sectionId: string;
  readonly ancestors: readonly string[];
}
/** The most specific match for `pathname` in `sections` (see the file header), or null. */
export declare function matchActive(sections: readonly NavSection<unknown>[], pathname: string): ActiveMatch | null;
/** Every item whose href is `href` (the same page linked twice, from Favourites and from its space). */
export declare function itemsWithHref(sections: readonly NavSection<unknown>[], href: string): readonly string[];
//#endregion