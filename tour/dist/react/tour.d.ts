import { TourProgress, TourState, TourStep } from "../core/tour.js";
import "../core/index.js";
import { TargetResolver } from "../dom/target.js";
import "../dom/index.js";
import { StorageOption } from "./storage.js";
import { ReactNode } from "react";
//#region src/react/tour.d.ts
/** A tour step whose title and body are React nodes. */
export type ReactTourStep<Context = unknown> = TourStep<ReactNode, Context>;
/**
 * The router seam: how a tour that spans pages moves between them. The host
 * wraps its own router (TanStack, React Router, Next, a tab state) in these
 * two functions; the tour never imports a router.
 */
export interface TourRouter {
  /** True when the app is already on `route`. */
  isAt(route: string): boolean;
  /** Go to `route`; may return a promise that settles once the page has rendered. */
  navigate(route: string): void | Promise<void>;
}
/** Where the current step's target is: still being looked for, on the page, or not found after the wait. */
export declare const TARGET_STATUSES: readonly ["none", "pending", "found", "missing"];
/** Where the current step's target is: one of `TARGET_STATUSES`. */
export type TargetStatus = (typeof TARGET_STATUSES)[number];
/** The attribute a tour card carries; keys pressed inside it always belong to the tour. */
export declare const TOUR_CARD_ATTRIBUTE = "data-tour-card";
/** How long a step waits for its target to appear before its `whenMissing` policy applies. */
export declare const DEFAULT_TARGET_WAIT_MS = 1500;
/** Options for `useTour`: the steps, storage, router, target lookup, keyboard and lifecycle callbacks. */
export interface UseTourOptions<Context = undefined> {
  /** Storage key and the tour's identity. */
  readonly id: string;
  /** The tour's steps, in order. */
  readonly steps: readonly ReactTourStep<Context>[];
  /** What each step's `when` reads (role, plan, flags). */
  readonly context?: Context;
  /** The tour's state, owned by the host; leave out to let the hook own it. */
  readonly state?: TourState;
  /**
   * The starting state when uncontrolled.
   * @default `INITIAL_TOUR_STATE`
   */
  readonly defaultState?: TourState;
  /** Called when the state changes, with the new state. */
  readonly onStateChange?: (state: TourState) => void;
  /** Default: localStorage. `null` keeps progress in memory only. */
  readonly storage?: StorageOption;
  /**
   * Whether to pick up a tour left mid-way (a reload, a crash) on mount. False waits for `resume()`.
   * @default true
   */
  readonly resumeOnMount?: boolean;
  /** Navigates to a step's `route` before its target is looked for. */
  readonly router?: TourRouter;
  /** Finds the element for a step's target key; `defaultTargetResolver` when left out. */
  readonly resolveTarget?: TargetResolver;
  /**
   * How long a step waits for its target to appear, ms, before its `whenMissing` policy applies.
   * @default 1500
   */
  readonly targetWaitMs?: number;
  /**
   * Whether to scroll the target into view when it is off screen.
   * @default true
   */
  readonly scrollIntoView?: boolean;
  /**
   * How a found target is brought into view (the scroll seam): the default `revealTarget`
   * scrolls natively and smoothly, instantly under reduced motion. Swap it for a virtual list's
   * `scrollToIndex`, a custom scroll container or an animation library.
   * @default `revealTarget`
   */
  readonly reveal?: (target: Element) => void;
  /**
   * Whether ←/→ move and Escape skips. Ignored while focus is in a text field.
   * @default true
   */
  readonly keyboard?: boolean;
  /** Called when a new step shows, with the step and its index in the full list. */
  readonly onStepChange?: (step: ReactTourStep<Context>, index: number) => void;
  /** Called when the tour reaches its end (completed, not skipped). */
  readonly onComplete?: () => void;
  /** Called when the user ends the tour early, with the step showing at the time. */
  readonly onSkip?: (step: ReactTourStep<Context> | null) => void;
}
/** What `useTour` returns: the tour's state, current step and target, and the actions that drive it. */
export interface TourController<Context = undefined> {
  readonly id: string;
  readonly steps: readonly ReactTourStep<Context>[];
  readonly state: TourState;
  readonly running: boolean;
  /** The showing step, or null when the tour is not running. */
  readonly step: ReactTourStep<Context> | null;
  readonly progress: TourProgress;
  /** Indexes of the steps that apply to this context, in order (what progress counts). */
  readonly applicable: readonly number[];
  readonly target: Element | null;
  readonly targetStatus: TargetStatus;
  /** A saved mid-way state exists and was not picked up (with `resumeOnMount: false`). */
  readonly canResume: boolean;
  start(index?: number): void;
  next(): void;
  back(): void;
  goTo(stepId: string): void;
  skip(): void;
  complete(): void;
  resume(): void;
  reset(): void;
}
/** The category the tour's commands show under in a host's cheatsheet or keymap editor. */
export declare const TOUR_KEY_CATEGORY = "Product tour";
/**
 * The product tour hook: runs the steps through `tourReducer`, persists progress for Resume, finds and reveals each step's target, follows routes and binds ←, → (swapped in right-to-left text) and Escape.
 */
export declare function useTour<Context = undefined>(options: UseTourOptions<Context>): TourController<Context>;
//#endregion