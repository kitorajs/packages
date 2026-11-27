//#region src/core/rank.d.ts
/** What the ranker reads from an item. */
export interface Rankable {
  readonly title: string;
  readonly keywords?: readonly string[];
}
/** The items matching `query`, best match first; an empty query keeps every item in order. */
export declare function rankItems<T extends Rankable>(items: readonly T[], query: string, limit?: number): T[];
//#endregion