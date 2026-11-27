//#region src/core/toast.d.ts
/** How urgently a toast is announced: `low` politely (the viewport is a polite live region), `high` urgently (an `alertdialog` and an `alert` announcement). */
export declare const TOAST_PRIORITIES: readonly ["low", "high"];
/** One of `TOAST_PRIORITIES`. */
export type ToastPriority = (typeof TOAST_PRIORITIES)[number];
/** Why a toast closed: its clock ran out, the user closed it (the × button, an action), swiped it, pressed Escape, code closed it, or a full group dropped it. */
export declare const TOAST_CLOSE_REASONS: readonly ["timeout", "user", "swipe", "escape", "action", "programmatic", "dropped"];
/** One of `TOAST_CLOSE_REASONS`. */
export type ToastCloseReason = (typeof TOAST_CLOSE_REASONS)[number];
/** What a toast's `onClose` receives: why it closed and the toast as it was. */
export interface ToastCloseDetails {
  /** Why the toast closed. */
  readonly reason: ToastCloseReason;
  /** The toast as it was when it closed. */
  readonly toast: ToastFields;
}
/** `starting` for the first frame of an enter, `ending` while the toast animates out (then it is removed). */
export type ToastTransitionStatus = "starting" | "ending";
/** What happens when a group already shows `limit` toasts (see the file comment). */
export declare const TOAST_OVERFLOW_POLICIES: readonly ["limit", "queue", "drop-oldest"];
/** One of `TOAST_OVERFLOW_POLICIES`. */
export type ToastOverflowPolicy = (typeof TOAST_OVERFLOW_POLICIES)[number];
/** The default time a toast stays up, ms (Base UI's `timeout`). */
export declare const TOAST_DEFAULT_TIMEOUT_MS = 5000;
/** The default number of toasts shown at once (Base UI's `limit`). */
export declare const TOAST_DEFAULT_LIMIT = 3;
/** The fields the store itself writes and reads on every toast. A host's own fields ride along on the record. */
export interface ToastFields {
  readonly id: string;
  readonly title?: unknown;
  readonly description?: unknown;
  /** Free text used to style the toast; `loading` never auto-closes. */
  readonly type?: string | undefined;
  /** Ms before the toast closes itself; `0` (or `Infinity`) never does. Defaults to the store's `timeout`. */
  readonly timeout?: number | undefined;
  readonly priority?: ToastPriority | undefined;
  readonly transitionStatus?: ToastTransitionStatus | undefined;
  /** Bumped by every update and by an `add` that updates in place, so a renderer can replay an "updated" pulse. */
  readonly updateKey: number;
  /** Closed to make room: older than the newest `limit` of its group (policy `limit`). The toast stays until it times out or is closed. */
  readonly limited: boolean;
  /** Waiting for a slot (policy `queue`): not shown, clock stopped. */
  readonly queued: boolean;
  /** The measured natural height, written by the renderer; `0` once the toast is closing. */
  readonly height?: number | undefined;
  /** How many times the same message was raised while on screen (dedupe); 1 for a fresh toast. */
  readonly count: number;
  readonly dedupeKey?: string | undefined;
  readonly createdAt: number;
  /** Ms left on the clock when it last stopped; the full time until it first runs; `Infinity` when the toast never closes itself. */
  readonly remaining: number;
  /** When the running clock started; undefined while queued, paused or sticky. */
  readonly startedAt: number | undefined;
  readonly onClose?: ((details: ToastCloseDetails) => void) | undefined;
  /** After the toast was removed from the list (after any exit animation). */
  readonly onRemove?: (() => void) | undefined;
}
/** The keys the store manages itself: a caller cannot pass them to `add` or `update`. */
export type ToastManagedKey = "updateKey" | "limited" | "queued" | "height" | "count" | "createdAt" | "remaining" | "startedAt" | "transitionStatus";
/** What a caller passes to `add`: every field but the managed ones, all optional. */
export type ToastAddOptions<T extends ToastFields = ToastFields> = Partial<Omit<T, ToastManagedKey | "id">> & {
  readonly id?: string | undefined;
};
/** What `update` accepts: a partial toast without its id and the managed fields. */
export type ToastUpdateOptions<T extends ToastFields = ToastFields> = Partial<Omit<T, ToastManagedKey | "id">>;
/** The timer seam, so tests (and a host with its own scheduler) drive time. */
export interface ToastClock {
  readonly now: () => number;
  readonly setTimeout: (fn: () => void, ms: number) => number;
  readonly clearTimeout: (handle: number) => void;
}
/** Where focus goes when the toast that holds it closes: the store decides which toast, the host moves focus. */
export interface ToastFocusHost {
  /** Focus is inside the viewport and visible (a keyboard arrived there): only then does closing a toast move it. */
  readonly active: () => boolean;
  readonly focusToast: (id: string) => void;
  /** Back to where focus was before it entered the viewport. */
  readonly restore: () => void;
}
/** Options for `createToastStore`. */
export interface ToastStoreOptions<T extends ToastFields = ToastFields> {
  /** Default ms a toast stays up. Default 5000. */
  readonly timeout?: number;
  /** Toasts shown at once per group. Default 3. */
  readonly limit?: number;
  /** What happens when a group already shows `limit` toasts. Default `limit`. */
  readonly overflow?: ToastOverflowPolicy;
  /** The group the limit is counted in (the feedback kit's screen position). One group by default. */
  readonly groupOf?: (toast: T) => string;
  /** Types that never close themselves. Default `["loading"]`. */
  readonly stickyTypes?: readonly string[];
  /** Remove a closed toast after this many ms; without it the renderer calls `remove` once its exit animation ended. */
  readonly exitMs?: number;
  /** What a `timeout` of `0` means: `never` closes by itself (Base UI), `now` closes at once (the feedback kit's `duration: 0`). Default `never`. */
  readonly zeroTimeout?: "never" | "now";
  /** New toasts start with `transitionStatus: "starting"` until the renderer measures them. Default true. */
  readonly enterTransition?: boolean;
  /** The timer seam; defaults to the browser's clock. */
  readonly clock?: ToastClock;
  /** Id generator; defaults to a counter, unique per store. */
  readonly createId?: () => string;
  /** Where focus goes when the toast that holds it closes; without it focus is not moved. */
  readonly focus?: ToastFocusHost;
}
/** What a viewer sees: the toasts newest first and the pointer and focus state around them. */
export interface ToastStoreState<T extends ToastFields = ToastFields> {
  /** The toasts, newest first. */
  readonly toasts: readonly T[];
  /** Whether the pointer is over the toast viewport. */
  readonly hovering: boolean;
  /** Whether focus is inside the toast viewport. */
  readonly focused: boolean;
  /** False while the browser window has lost focus (clocks stop, so nobody misses a toast). */
  readonly windowFocused: boolean;
  /** Hovered or focused: the stack lays out in full. */
  readonly expanded: boolean;
  /** A clock is stopped: hovered, focused, window blurred, or a pause reason is held. */
  readonly paused: boolean;
}
/** One toast's place in the list, for the `--toast-index` and `--toast-offset-y` variables. */
export interface ToastLayoutEntry {
  /** Position in the list, closing toasts included. */
  readonly domIndex: number;
  /** Position among the toasts that are not closing, `-1` for one that is. */
  readonly visibleIndex: number;
  /** Sum of the heights of the toasts before it: where it sits when the stack is expanded. */
  readonly offsetY: number;
}
/** The two messages of a promise toast: text (the description), or options, or a function of the result. */
export type ToastPromiseOption<Arg, T extends ToastFields> = string | ToastUpdateOptions<T> | ((arg: Arg) => string | ToastUpdateOptions<T>);
/** The messages of a promise toast: while it runs, when it resolves and when it rejects. */
export interface ToastPromiseOptions<Value, T extends ToastFields = ToastFields> {
  /** Text (the description), or the options of the loading toast (an `id`, a `type` other than loading is ignored). */
  readonly loading: string | ToastAddOptions<T>;
  /** The toast shown when the promise resolves, from its value. */
  readonly success: ToastPromiseOption<Value, T>;
  /** The toast shown when the promise rejects, from its error. */
  readonly error: ToastPromiseOption<unknown, T>;
}
/** The toast store: the queue of toasts, their timers and the viewer state a renderer subscribes to. */
export interface ToastStore<T extends ToastFields = ToastFields> {
  /** The current state, a new object on every change. */
  readonly getState: () => ToastStoreState<T>;
  /** Calls `listener` on every change. Returns the unsubscribe. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Adds a toast (or, with a known id or a dedupe hit, updates one in place); returns its id. Newest first. */
  readonly add: (options: ToastAddOptions<T>) => string;
  /** Changes a toast that is not closing; a new `timeout`, or leaving `loading`, restarts its clock. */
  readonly update: (id: string, updates: ToastUpdateOptions<T>) => void;
  /** The renderer's own writes (measured `height`, `transitionStatus`, `ref`): not an "update" (`updateKey` stays). */
  readonly updateInternal: (id: string, updates: Partial<T>, behavior?: {
    readonly resetTimer?: boolean;
    readonly markUpdated?: boolean;
  }) => void;
  /** Starts a toast's exit (`transitionStatus: "ending"`); with no id, every toast's. */
  readonly close: (id?: string, reason?: ToastCloseReason) => void;
  /** Removes a toast from the list, calling its `onRemove` unless `skipOnRemove`. */
  readonly remove: (id: string, behavior?: {
    readonly skipOnRemove?: boolean;
  }) => void;
  /** Shows a `loading` toast that becomes `success` or `error` when `promise` settles. Returns a promise that settles as `promise` does. */
  readonly promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value, T>) => Promise<Value>;
  /** Stops every running clock. Reasons stack: clocks restart only once every reason is resumed (and nobody hovers, focuses, or left the window). */
  readonly pause: (reason: string) => void;
  readonly resume: (reason: string) => void;
  readonly isPaused: () => boolean;
  /** The pointer is over a viewport (`scope` names it when there are several; the store is hovered while any is). */
  readonly setHovering: (hovering: boolean, scope?: string) => void;
  /** Keyboard focus is inside a viewport. */
  readonly setFocused: (focused: boolean, scope?: string) => void;
  readonly setWindowFocused: (focused: boolean) => void;
  /** Changes the defaults (a provider's props); a smaller `limit` takes effect at once. */
  readonly configure: (options: {
    readonly timeout?: number;
    readonly limit?: number;
  }) => void;
  /** Restarts the clocks that should run (after `dispose`). */
  readonly sync: () => void;
  /** Stops every clock and exit timer (the provider unmounted). */
  readonly dispose: () => void;
  /** Where each toast sits, memoized per list. */
  readonly layout: () => ReadonlyMap<string, ToastLayoutEntry>;
  readonly timeout: () => number;
  readonly limit: () => number;
}
/** Position of every toast: its index in the list, its index among the ones not closing, and the sum of the heights before it. */
export declare function toastLayoutOf(toasts: readonly ToastFields[]): ReadonlyMap<string, ToastLayoutEntry>;
/** The value of `--toast-index`: a closing toast keeps its list index (it leaves from where it was), the others count the visible ones. */
export declare function toastIndexVariable(toast: ToastFields, entry: ToastLayoutEntry | undefined): number;
/** The toast focus moves to when the one at `id` closes: the next one in the list that is not closing, else the previous one; undefined when none is left. */
export declare function nextToastToFocus(toasts: readonly ToastFields[], id: string): ToastFields | undefined;
/** A promise toast's option: a string is the description, a function is called with the settled value. */
export declare function resolveToastPromiseOption<Arg, T extends ToastFields>(option: ToastPromiseOption<Arg, T> | string | ToastUpdateOptions<T>, arg?: Arg): ToastUpdateOptions<T>;
/** Creates a toast store with no toasts. */
export declare function createToastStore<T extends ToastFields = ToastFields>(opts?: ToastStoreOptions<T>): ToastStore<T>;
//#endregion