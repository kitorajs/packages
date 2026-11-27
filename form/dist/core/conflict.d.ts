import { FormStore } from "./store.js";
//#region src/core/conflict.d.ts
/** How a differing path came to differ (see the file header). */
export declare const CONFLICT_KINDS: {
  readonly mine: "mine";
  readonly theirs: "theirs";
  readonly both: "both";
};
/** How a differing path came to differ: changed by `mine`, by `theirs`, or by `both` (see {@link CONFLICT_KINDS}). */
export type ConflictKind = (typeof CONFLICT_KINDS)[keyof typeof CONFLICT_KINDS];
/** Which side a true conflict keeps. */
export declare const CONFLICT_PICKS: {
  readonly mine: "mine";
  readonly theirs: "theirs";
};
/** The side a true conflict keeps: `mine` or `theirs` (see {@link CONFLICT_PICKS}). */
export type ConflictPick = (typeof CONFLICT_PICKS)[keyof typeof CONFLICT_PICKS];
/** One path where mine and theirs disagree. */
export interface ConflictField {
  path: string;
  kind: ConflictKind;
  base: unknown;
  mine: unknown;
  theirs: unknown;
}
/** Every path where `mine` and `theirs` differ, classified against `base`. Pure. */
export declare function diffConflict(args: {
  base: unknown;
  mine: unknown;
  theirs: unknown;
}): ConflictField[];
/**
 * The merged values: start from `theirs`, keep every `mine` row, and for each
 * `both` row take `picks[path]` (default {@link CONFLICT_PICKS.mine}).
 */
export declare function mergeConflict<V>(theirs: V, rows: readonly ConflictField[], picks?: Readonly<Record<string, ConflictPick>>): V;
/** The store surface {@link resolveConflict} needs (a `FormStore` is one). */
export type ConflictStore<T extends object> = Pick<FormStore<T, unknown, unknown>, "getValues" | "baseline" | "rebase" | "reset">;
/**
 * Accept the server's record as the new baseline (so the next submit carries
 * ITS lock token) and keep this tab's kept changes as unsaved edits on top:
 * `theirs` → baseline, merged values → current values (dirty where they differ).
 * Then the user reviews and submits again. Returns the rows it resolved.
 */
export declare function resolveConflict<T extends object>(store: ConflictStore<T>, theirs: T, picks?: Readonly<Record<string, ConflictPick>>): ConflictField[];
//#endregion