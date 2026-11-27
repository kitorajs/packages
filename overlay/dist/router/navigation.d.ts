import { OverlayId } from "../core/ids.js";
import { OverlayStack } from "../core/stack.js";
import "../core/index.js";
//#region src/router/navigation.d.ts
/** The router's history actions (TanStack's `HistoryAction`, restated so this file imports no router). */
export declare const NAVIGATION_ACTIONS: readonly ["PUSH", "REPLACE", "BACK", "FORWARD", "GO"];
/** One of the router's history actions: one of `NAVIGATION_ACTIONS`. */
export type NavigationAction = (typeof NAVIGATION_ACTIONS)[number];
/** A navigation described for the overlay stack: what it does to history, the path and the route overlays. */
export interface NavigationIntent {
  readonly action: NavigationAction;
  /** The pathname changes: the page under every overlay is going away. */
  readonly pathChanged: boolean;
  /** Route-overlay entries whose `?overlay=` slice the next location drops. */
  readonly leaving: readonly OverlayId[];
  /** The history sentinel entry a Back would pop (the history entry being left was pushed for it), else null. */
  readonly sentinel: OverlayId | null;
}
/** How navigations treat the overlays the stack holds. */
export interface NavigationRules {
  /** A path change closes every root entry with `route` (O25), asking their guards. */
  readonly closeOnNavigate: boolean;
}
/**
 * True = block the navigation. Order:
 * 1. Back with a target (a sentinel entry, or the route overlay the URL loses):
 *    Back belongs to the entry in FRONT (`POLICY_REASONS` act on the top only),
 *    so when something is stacked above the target the front entry is asked
 *    with `back` and the history stays put; otherwise the target closes with
 *    `back` and its guards may veto.
 * 2. Everything else the navigation removes closes with `route`, top first,
 *    each through its guards; the first refusal blocks.
 */
export declare function navigationBlocked(stack: OverlayStack, intent: NavigationIntent, rules: NavigationRules): Promise<boolean>;
/** True while any active entry reports dirty: the page should ask before unloading. */
export declare function anyDirty(stack: OverlayStack): boolean;
//#endregion