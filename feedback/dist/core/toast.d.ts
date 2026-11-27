import { ToastClock, ToastPriority, ToastStore } from "@kitora/primitives/core";
//#region src/core/toast.d.ts
/** Every toast type, in the order the gallery lists them. `loading` never auto-closes. */
export declare const TOAST_TYPES: readonly ["default", "success", "info", "warning", "error", "loading"];
/** One of {@link TOAST_TYPES}. */
export type ToastType = (typeof TOAST_TYPES)[number];
/** The six screen corners and edges a toast can stack at. */
export declare const TOAST_POSITIONS: readonly ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"];
/** One of {@link TOAST_POSITIONS}. */
export type ToastPosition = (typeof TOAST_POSITIONS)[number];
/**
 * How long each type stays up, in ms. Errors and warnings stay longer because
 * they usually need reading; loading stays until its promise settles.
 */
export declare const DEFAULT_DURATIONS: { readonly [T in ToastType]: number; };
/** Time a dismissed toast spends in `leaving` before it is removed, matching the exit transition. */
export declare const DEFAULT_EXIT_MS = 200;
/** A button on a toast. The toast closes after `onClick` unless `keepOpen` is set. */
export interface ToastAction {
  readonly label: string;
  readonly onClick: (id: string) => void;
  readonly keepOpen?: boolean;
}
/** Why a toast went away, passed to `onDismiss`. */
export declare const DISMISS_REASONS: readonly ["timeout", "user", "swipe", "action", "programmatic", "dropped"];
/** One of {@link DISMISS_REASONS}. */
export type DismissReason = (typeof DISMISS_REASONS)[number];
/**
 * How urgently a toast is announced: `high` interrupts (an assertive `role="alert"` copy, as the primitives' `Toast.Viewport` does), `low` waits for a pause (the polite
 * list). Errors default to `high`, every other type to `low` ({@link defaultToastPriority}).
 */
export declare function defaultToastPriority(type: ToastType | undefined): ToastPriority;
/** What a caller passes to `add`. Everything but `title` has a default. `N` is the content type (`string` here, `ReactNode` in the React layer). */
export interface ToastInput<N = string> {
  /** Reusing an id updates that toast in place (and restarts its timer) instead of adding one. */
  readonly id?: string;
  readonly type?: ToastType;
  readonly title: N;
  readonly description?: N;
  /** `high` is announced at once (assertive), `low` politely. Default: `high` for `error`, else `low`. */
  readonly priority?: ToastPriority;
  /** Anything the host wants to carry on the toast (a record id, a payload a custom renderer reads); the store never looks at it. */
  readonly data?: unknown;
  /**
   * Draws this one toast instead of the default card (the React layer's `toast.custom(render)`): the renderer still wraps it in its card root, so swipe, Escape, the
   * stack and the timers keep working, and the parts (close, actions) can be used inside it.
   */
  readonly render?: (toast: Toast<N>) => N;
  /** Ms on screen; `Infinity` keeps it until dismissed. Defaults per type ({@link DEFAULT_DURATIONS}). */
  readonly duration?: number;
  /** Defaults to the toaster's position. */
  readonly position?: ToastPosition;
  readonly action?: ToastAction;
  readonly cancel?: ToastAction;
  /** False hides the close button and ignores swipes; the toast still times out. */
  readonly dismissible?: boolean;
  /**
   * Toasts with the same key collapse into one whose `count` goes up and whose
   * timer restarts. Defaults to `type|title|description` when the store's
   * `dedupe` is on; `false` opts one toast out.
   */
  readonly dedupeKey?: string | false;
  readonly onDismiss?: (toast: Toast<N>, reason: DismissReason) => void;
}
/**
 * `queued` waits for a slot (the position already shows `max`), `active` is
 * on screen with a running or paused timer, `leaving` is animating out.
 */
export declare const TOAST_STATES: readonly ["queued", "active", "leaving"];
/** One of {@link TOAST_STATES}. */
export type ToastState = (typeof TOAST_STATES)[number];
/** One toast as the store holds it; immutable, replaced on every change. */
export interface Toast<N = string> {
  readonly id: string;
  readonly type: ToastType;
  readonly title: N;
  readonly description: N | undefined;
  /** How urgently it is announced (resolved: the input's, else {@link defaultToastPriority}). */
  readonly priority: ToastPriority;
  readonly data: unknown;
  /** The custom renderer of a `toast.custom` toast; undefined for a default card. */
  readonly render: ((toast: Toast<N>) => N) | undefined;
  readonly duration: number;
  readonly position: ToastPosition;
  readonly action: ToastAction | undefined;
  readonly cancel: ToastAction | undefined;
  readonly dismissible: boolean;
  readonly dedupeKey: string | undefined;
  /** How many times the same toast was raised while on screen (dedupe); 1 for a fresh toast. */
  readonly count: number;
  readonly state: ToastState;
  readonly createdAt: number;
  /** Ms left on the timer when it last stopped; equals `duration` until the toast first goes active. */
  readonly remaining: number;
  /** When the running timer started, or undefined while queued, paused or sticky. */
  readonly startedAt: number | undefined;
  /** Bumped by every update so a renderer can replay its "updated" pulse. */
  readonly revision: number;
  readonly onDismiss: ((toast: Toast<N>, reason: DismissReason) => void) | undefined;
}
/**
 * What happens when a position already shows `max` toasts: `queue` holds the
 * new one until a slot frees (nothing is lost), `drop-oldest` dismisses the
 * oldest on screen so the newest is always visible.
 */
export declare const OVERFLOW_POLICIES: readonly ["queue", "drop-oldest"];
/** One of {@link OVERFLOW_POLICIES}. */
export type OverflowPolicy = (typeof OVERFLOW_POLICIES)[number];
/** How a toast store from {@link createToastStore} behaves: where toasts stack, how many show, how long they stay. */
export interface ToastStoreOptions {
  /** Default position for toasts that name none. */
  readonly position?: ToastPosition;
  /** Toasts on screen per position before the overflow policy applies. Default 3. */
  readonly max?: number;
  readonly overflow?: OverflowPolicy;
  /** Collapse identical toasts into one with a count. Default true. */
  readonly dedupe?: boolean;
  readonly durations?: Partial<{ readonly [T in ToastType]: number; }>;
  readonly exitMs?: number;
  readonly clock?: ToastClock;
  /** Id generator; defaults to a counter, which is unique per store. */
  readonly createId?: () => string;
}
/** Fields `update` may change; the rest of a toast is fixed at creation. A type change without a `priority` takes the new type's default priority. */
export type ToastPatch<N = string> = Partial<Pick<ToastInput<N>, "type" | "title" | "description" | "duration" | "action" | "cancel" | "dismissible" | "priority" | "data">>;
/** A promise-toast message: fixed text, or text computed from the settled value. */
export type ToastMessage<A> = string | ((arg: A) => string);
/** Messages for a promise toast: a string, or a function of the settled value. */
export interface PromiseMessages<T> {
  readonly loading: string;
  readonly success: ToastMessage<T>;
  readonly error: ToastMessage<unknown>;
  readonly description?: {
    readonly success?: ToastMessage<T>;
    readonly error?: ToastMessage<unknown>;
  };
}
/** A toast store from {@link createToastStore}: the toasts and the calls that raise, update, dismiss and time them. */
interface ToastStore$1<N = string> {
  /** Every toast, oldest first (the order they were raised); the same array until something changes. */
  readonly getSnapshot: () => readonly Toast<N>[];
  readonly subscribe: (listener: () => void) => () => void;
  /** Adds (or, with a known id or a dedupe hit, updates) a toast; returns its id. */
  readonly add: (input: ToastInput<N>) => string;
  readonly update: (id: string, patch: ToastPatch<N>) => void;
  readonly dismiss: (id?: string, reason?: DismissReason) => void;
  /**
   * Stops every running timer. Reasons stack (hover AND focus AND a hidden tab),
   * so timers restart only once every reason is resumed.
   */
  readonly pause: (reason: string) => void;
  readonly resume: (reason: string) => void;
  readonly isPaused: () => boolean;
  /**
   * The viewer side of the underlying primitives store (hovered, focused per region `scope`, window focus), which the headless region hooks and the primitives' viewport
   * hook drive: hovering or focusing a region pauses the clocks through it.
   */
  readonly viewer: Pick<ToastStore<any>, "setHovering" | "setFocused" | "setWindowFocused" | "resume" | "getState">;
  /** Shows a loading toast that turns into success or error when `promise` settles. Returns the promise. */
  readonly promise: <T>(promise: Promise<T>, messages: PromiseMessages<T>, input?: Omit<ToastInput<N>, "title" | "type" | "description" | "render">) => Promise<T>;
  readonly options: Required<Pick<ToastStoreOptions, "position" | "max" | "overflow" | "dedupe" | "exitMs">>;
}
/** The default dedupe key: same type, title and description means the same message. */
export declare function defaultDedupeKey(input: Pick<ToastInput, "type" | "title" | "description">): string;
/**
 * A toast store whose content is `N` (default `string`). The second, non-generic signature is only there so `ReturnType<typeof createToastStore>` stays
 * `ToastStore<string>` (TypeScript reads the last overload), as it was before the store took a content type.
 */
declare function createToastStore$1<N = string>(opts?: ToastStoreOptions): ToastStore$1<N>;
declare function createToastStore$1(opts?: ToastStoreOptions): ToastStore$1<string>;
//#endregion
export { type ToastClock, type ToastPriority, ToastStore$1 as ToastStore, createToastStore$1 as createToastStore };