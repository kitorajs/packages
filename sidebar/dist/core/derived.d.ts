import { NavSection } from "./model.js";
//#region src/core/derived.d.ts
/** Joins a derived section's id and the source item's id. */
export declare const DERIVED_ID_SEPARATOR = "::";
/** The source item id of a derived row id (`favorites::api` → `api`); the id itself when it is not derived. */
export declare function sourceIdOf(id: string): string;
/** What a derived section is called and says when it is empty. */
export interface DerivedSectionOptions {
  readonly id: string;
  readonly label: string;
  readonly empty?: string;
  readonly limit?: number;
}
/**
 * The Favourites section (S31): every item flagged `favorite`, in nav order,
 * a starred folder with its subtree (S34). A favourite inside a starred
 * folder is listed once, under the folder.
 */
export declare function favoritesSection<T>(sections: readonly NavSection<T>[], options: DerivedSectionOptions): NavSection<T>;
/**
 * The Recents section (S33): the items of `recents` (newest first, the store's
 * `recents`) that still exist, without their children, capped at `limit`
 * (default {@link RECENTS_MAX}).
 */
export declare function recentsSection<T>(sections: readonly NavSection<T>[], recents: readonly string[], options: DerivedSectionOptions): NavSection<T>;
//#endregion