import { Peer, ViewportState } from "./model.js";
//#region src/core/follow.d.ts
/** Follow outcomes. Canonical list. */
export declare const FOLLOW_ACTIONS: {
  readonly apply: "apply";
  readonly wait: "wait";
  readonly stop: "stop";
};
/** What a follower should do. */
export type FollowDecision<TCustom = unknown> = {
  readonly action: typeof FOLLOW_ACTIONS.apply;
  readonly leader: Peer<TCustom>;
  readonly viewport: ViewportState;
} | {
  readonly action: typeof FOLLOW_ACTIONS.wait;
  readonly leader: Peer<TCustom>;
} | {
  readonly action: typeof FOLLOW_ACTIONS.stop;
};
/** Decide follow for `surface` while following `clientId`. Following yourself, or a client that left, stops. */
export declare function decideFollow<TCustom>(peers: readonly Peer<TCustom>[], clientId: string, surface: string): FollowDecision<TCustom>;
/** True when two viewports are the same within half a pixel and 0.1% zoom (no re-apply loops). */
export declare function sameViewport(a: ViewportState | null, b: ViewportState | null): boolean;
//#endregion