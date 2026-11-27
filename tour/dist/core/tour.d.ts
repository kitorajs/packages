//#region src/core/tour.d.ts
/** Where a tour is in its life. `completed` = reached the end; `skipped` = closed early (Skip, Escape, ×). */
export declare const TOUR_STATUSES: readonly ["idle", "running", "completed", "skipped"];
/** Where a tour is in its life: one of `TOUR_STATUSES`. */
export type TourStatus = (typeof TOUR_STATUSES)[number];
/** Sides a step's popover can sit on, relative to its target. */
export declare const TOUR_SIDES: readonly ["top", "bottom", "left", "right"];
/** A side a step's popover can sit on: one of `TOUR_SIDES`. */
export type TourSide = (typeof TOUR_SIDES)[number];
/** How a step's popover lines up along its side of the target. */
export declare const TOUR_ALIGNS: readonly ["start", "center", "end"];
/** How a step's popover lines up along its side: one of `TOUR_ALIGNS`. */
export type TourAlign = (typeof TOUR_ALIGNS)[number];
/**
 * What a step does when its target is not on the page after the wait:
 * `center` shows it as a centred card with no spotlight hole; `skip` moves on.
 */
export declare const MISSING_TARGET_POLICIES: readonly ["center", "skip"];
/** What a step does when its target is missing: one of `MISSING_TARGET_POLICIES`. */
export type MissingTargetPolicy = (typeof MISSING_TARGET_POLICIES)[number];
/** What makes a step advance by itself: nothing (the Next button) or a click on its target. */
export declare const ADVANCE_TRIGGERS: readonly ["button", "target-click"];
/** What makes a step advance by itself: one of `ADVANCE_TRIGGERS`. */
export type AdvanceTrigger = (typeof ADVANCE_TRIGGERS)[number];
/** One step. `Body` is the content type: a string in plain data, a ReactNode in the React layer. */
export interface TourStep<Body = string, Context = unknown> {
  readonly id: string;
  /** Opaque target key; null or absent = a centred step with no anchor (a welcome card). */
  readonly target?: string | null;
  readonly title: Body;
  readonly body?: Body;
  /**
   * Side of the target the popover sits on.
   * @default "bottom"
   */
  readonly side?: TourSide;
  /**
   * How the popover lines up along its side of the target.
   * @default "center"
   */
  readonly align?: TourAlign;
  /** The route this step lives on; the router adapter navigates there before the step resolves. */
  readonly route?: string;
  /**
   * Spotlight padding around the target in px.
   * @default 6
   */
  readonly padding?: number;
  /**
   * What advances the step: the Next button, or a click on the target. `target-click` also lets the target take clicks through the spotlight.
   * @default "button"
   */
  readonly advanceOn?: AdvanceTrigger;
  /**
   * Whether the user can use the highlighted element while the step shows.
   * @default false
   */
  readonly interactive?: boolean;
  /**
   * What the step does when its target is not on the page after the wait.
   * @default "center"
   */
  readonly whenMissing?: MissingTargetPolicy;
  /**
   * Show this step only when true for the current context (role, plan, feature
   * flag). Method syntax on purpose: a step list typed for `Context` must stay
   * usable where the context may still be unset.
   */
  when?(context: Context): boolean;
}
/** The tour machine's state: its status and the current step index. */
export interface TourState {
  /** Where the tour is in its life. */
  readonly status: TourStatus;
  /** Index into the full step list; meaningful while `running`, kept afterwards for Resume. */
  readonly index: number;
}
/** The state of a tour that has not started: idle at the first step. */
export declare const INITIAL_TOUR_STATE: TourState;
/** An action for `tourReducer`: start, move, skip, complete, reset or restore a saved state. */
export type TourAction = {
  readonly type: "start";
  readonly index?: number;
} | {
  readonly type: "next";
} | {
  readonly type: "back";
} | {
  readonly type: "goTo";
  readonly index: number;
} | {
  readonly type: "skip";
} | {
  readonly type: "complete";
} | {
  readonly type: "reset";
} | {
  readonly type: "restore";
  readonly state: TourState;
};
/** True when the step applies to this context (no `when` = always). */
export declare function stepApplies<B, C>(step: TourStep<B, C>, context: C): boolean;
/** First index at or after `from` (moving by `dir`) whose step applies; -1 when none. */
export declare function findApplicable<B, C>(steps: readonly TourStep<B, C>[], from: number, dir: 1 | -1, context: C): number;
/**
 * The tour reducer. Pure: the same state, action, steps and context always give
 * the same next state. Actions that make no sense in the current status return
 * the state unchanged (Next on an idle tour), so a double click never corrupts it.
 */
export declare function tourReducer<B, C>(state: TourState, action: TourAction, steps: readonly TourStep<B, C>[], context: C): TourState;
/** Where the user is in the tour, from `tourProgress`. */
export interface TourProgress {
  /** 1-based position among the steps that apply; 0 when not running. */
  readonly current: number;
  /** Number of steps that apply to this context. */
  readonly total: number;
  /** Whether the current step is the first that applies. */
  readonly isFirst: boolean;
  /** Whether the current step is the last that applies. */
  readonly isLast: boolean;
  /** 0..1, for a progress bar. */
  readonly fraction: number;
}
/** Progress among the steps that apply to this context. */
export declare function tourProgress<B, C>(state: TourState, steps: readonly TourStep<B, C>[], context: C): TourProgress;
/** True when a saved state can be resumed: it was left mid-way, on a step that still exists and applies. */
export declare function canResume<B, C>(state: TourState, steps: readonly TourStep<B, C>[], context: C): boolean;
/** Version of the saved shape; bump on an incompatible change and old values read as nothing saved. */
export declare const TOUR_SNAPSHOT_VERSION = 1;
/** The saved form of a tour's state. The step id is kept so a reordered tour resumes on the same step. */
export declare function serializeTour<B, C>(state: TourState, steps: readonly TourStep<B, C>[]): string;
/** The state saved by `serializeTour`, or null when nothing (valid) is saved or its step no longer exists. */
export declare function parseTour<B, C>(text: string | null, steps: readonly TourStep<B, C>[]): TourState | null;
//#endregion