//#region src/core/breadcrumbs.d.ts
/** One step of the trail; the last is the current page. */
export interface Crumb {
  readonly id: string;
  readonly label: string;
  /** Absent for a step that is not a page (a folder, a section). */
  readonly href?: string;
}
/**
 * The breadcrumb seam: where a trail comes from. Implement it over a router's
 * matches, a CMS tree or a nav model; the shell never cares which.
 */
export interface CrumbSource {
  /** The trail for `location`, outermost first; empty when nothing matches. */
  crumbsFor(location: string): readonly Crumb[];
}
/** A source that always answers the same trail (a page that knows its own crumbs). */
export declare function staticCrumbSource(crumbs: readonly Crumb[]): CrumbSource;
/** How {@link pathCrumbSource} turns a URL path into crumbs. */
export interface PathCrumbOptions {
  /** A crumb before the first segment (the app, the workspace). */
  readonly root?: Crumb;
  /** Label for a segment's full path (`/p/web`), else the segment itself, title-cased. */
  readonly labels?: Readonly<Record<string, string>>;
  /** Paths that are not pages (no href), e.g. `/p`. */
  readonly nonPages?: readonly string[];
}
/** `web-app` → `Web app`: the fallback label for a path segment. */
export declare function segmentLabel(segment: string): string;
/**
 * A source that reads the trail off the URL path: one crumb per segment, the
 * href being the path up to it. For a route tree with no nav model at all.
 */
export declare function pathCrumbSource(options?: PathCrumbOptions): CrumbSource;
/** A trail split for display: the first crumb, the hidden middle (an ellipsis menu), and the tail. */
export interface CollapsedCrumbs {
  readonly head: readonly Crumb[];
  readonly hidden: readonly Crumb[];
  readonly tail: readonly Crumb[];
}
/**
 * Fit `crumbs` into `max` visible steps. Keeps the first (where you are in the
 * app) and the last `max - 1` (where you are in the page tree); the middle goes
 * behind an ellipsis. `max` 1 shows only the current page (a phone header).
 */
export declare function collapseCrumbs(crumbs: readonly Crumb[], max: number): CollapsedCrumbs;
//#endregion