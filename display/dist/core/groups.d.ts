//#region src/core/groups.d.ts
/** One run of consecutive items that share a group name (`undefined` = no heading). */
export interface ItemGroup<T> {
  readonly name: string | undefined;
  readonly items: readonly T[];
}
/**
 * Splits `items` into runs of consecutive equal `groupOf` values, keeping order. Equal names that
 * are not adjacent form separate runs, so a feed sorted by time never reorders to merge headings.
 */
export declare function groupConsecutive<T>(items: readonly T[], groupOf: (item: T) => string | undefined): ItemGroup<T>[];
//#endregion