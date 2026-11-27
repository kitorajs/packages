//#region src/fields/roving.d.ts
/**
 * Index to move to from `current` for a navigation key over `count` items,
 * skipping `disabled` ones and wrapping (radio-group behaviour); `null` when the
 * key is not a navigation key or nothing is enabled. The key table and the
 * wrap / skip maths are `@kitora/keyboard/roving`'s (`listMove` with
 * `orientation: "both"`, `listIndex` with `loop`), shared with every other
 * list in the repo.
 */
export declare function rovingIndex(key: string, current: number, count: number, disabled?: (i: number) => boolean): number | null;
//#endregion