//#region src/core/delay-group.d.ts
/** An open and a close delay, in ms. `undefined` leaves a part to its own default. */
export interface GroupDelay {
  readonly open?: number;
  readonly close?: number;
}
/** A timer the group can start and cancel; tests pass a fake clock. */
export interface DelayScheduler {
  /** Runs `fn` after `ms`; returns the cancel function. */
  readonly start: (ms: number, fn: () => void) => () => void;
}
/** Options for `createDelayGroup`. */
export interface DelayGroupOptions {
  /** The provider's delay (`open`) and close delay (`close`). */
  readonly delay: GroupDelay;
  /** How long the group stays warm after the last member closed. Base UI's default 400. */
  readonly timeoutMs?: number;
  /** The timer the group uses; tests pass a fake clock. Defaults to `setTimeout`. */
  readonly scheduler?: DelayScheduler;
}
/** What the group tells its members. */
export interface DelayGroupMember {
  /** Members are told when a sibling took over (they must close, with reason `none`) or when the instant phase starts and ends for them. */
  readonly close: () => void;
  /** Puts the member in or out of the instant phase (open and close at once, without animation). */
  readonly setInstantPhase: (instant: boolean) => void;
}
/** A tooltip delay group: the shared open delay of the tooltips under one provider, warm while one is open and for `timeoutMs` after. */
export interface DelayGroup {
  /**
   * The open delay a member that is about to be hovered gets: `0` while the group is warm (some member is
   * open, or one closed less than `timeoutMs` ago), else the provider's open delay (possibly `undefined`).
   */
  openDelay(): number | undefined;
  /** The close delay for members that did not set their own. */
  closeDelay(): number | undefined;
  /** True while the group is warm. */
  isWarm(): boolean;
  /** A member opened. A different member that was open is closed, and both enter the instant phase. */
  opened(id: string, member: DelayGroupMember): void;
  /** A member closed. If it was the group's current one the group starts cooling down. */
  closed(id: string, isStillOpen: () => boolean): void;
  /** A member unmounted. */
  forget(id: string): void;
}
/** Creates a delay group: the first member opens after the provider's delay, the next ones at once while the group is warm. */
export declare function createDelayGroup(options: DelayGroupOptions): DelayGroup;
//#endregion