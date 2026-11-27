import { WindowTier } from "./vocabulary.js";
//#region src/core/zorder.d.ts
/** What the z-order needs to know about one window. */
export interface ZNode {
  readonly id: string;
  readonly owner: string | null;
  readonly tier: WindowTier;
  /** App-modal (W58): paints at `MODAL_RANK` (rule 3). Absent = false. */
  readonly modal?: boolean;
}
/** The paint rank of an app-modal window and its owned windows: above the `above` tier, so nothing it blocks can cover it. */
export declare const MODAL_RANK: number;
/** The windows by id, for owner lookups. */
export type ZNodes = ReadonlyMap<string, ZNode>;
/** The top-level window of `id`'s owner chain (itself when it has no owner). A missing or cyclic owner ends the walk. */
export declare function rootOf(id: string, nodes: ZNodes): string;
/** True when `ancestor` is on `id`'s owner chain (not `id` itself). */
export declare function isOwnedBy(id: string, ancestor: string, nodes: ZNodes): boolean;
/** `id` and every window it owns, directly or not, in `stack` order. */
export declare function subtreeOf(id: string, stack: readonly string[], nodes: ZNodes): string[];
/**
 * The stack with `id` raised (rule 1): its owner group moves to the top, and
 * inside the group `id` with its own subtree goes last, so the window and the
 * palettes it owns paint above its owner and its siblings.
 */
export declare function raise(stack: readonly string[], id: string, nodes: ZNodes): string[];
/** The highest tier on `id`'s owner chain, itself included (rule 2). */
export declare function effectiveTier(id: string, nodes: ZNodes): number;
/** Paint order, bottom first: the activation stack stably sorted by effective tier (rule 2). */
export declare function paintOrder(stack: readonly string[], nodes: ZNodes): string[];
//#endregion