import { Crumb, CrumbSource } from "../core/breadcrumbs.js";
import { NavSection } from "@kitora/sidebar";
//#region src/react/nav-crumbs.d.ts
/** What {@link navCrumbSource} adds around the matched trail. */
export interface NavCrumbOptions {
  /** A crumb before everything (the workspace, the app). */
  readonly root?: Crumb;
  /** Include the matched section's label as a non-link step. */
  readonly withSection?: boolean;
}
/** A `CrumbSource` over a sidebar nav. */
export declare function navCrumbSource<T>(nav: readonly NavSection<T>[], options?: NavCrumbOptions): CrumbSource;
/**
 * The trail for `location` in `nav`: the root, the section label (when it has
 * one and `withSection`), each ancestor, then the active item. Only the root
 * (or nothing) when nothing matches, so the header can fall back to a title.
 */
export declare function breadcrumbsFor<T>(nav: readonly NavSection<T>[], location: string, options?: NavCrumbOptions): readonly Crumb[];
//#endregion