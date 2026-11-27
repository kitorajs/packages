import { CloseReason, DismissReason, OverlayDriver, OverlayKind, OverlayStatus, PolicyReason } from "./vocabulary.js";
import { OverlayId, OverlayIdFactory } from "./ids.js";
import { OverlayResult } from "./result.js";
import { DismissPolicy, ModalMode } from "./policy.js";
import { CloseGuard, GuardConfirmer } from "./guard.js";
import { FocusTarget, OpenerRef } from "./opener.js";
import { DismissLayers } from "@kitora/primitives/core";
//#region src/core/stack.d.ts
/** What a driver passes to open one entry. Everything but `kind` has a documented default. */
export interface EntrySpec {
  readonly kind: OverlayKind;
  /** Default from the kind (`DEFAULT_MODAL`). */
  readonly modal?: ModalMode;
  /** The entry this one is nested in (a popover in a sheet, a confirm in a dialog). Must be active. */
  readonly parentId?: OverlayId | null;
  /** Where focus returns, in preference order (menu item, then menu trigger). Default: none, so the walk goes to the parent. */
  readonly opener?: FocusTarget | readonly FocusTarget[] | null;
  /** Default `"jsx"`, the primary driver. */
  readonly driver?: OverlayDriver;
  /** Partial override of the kind's `DEFAULT_DISMISS`. */
  readonly dismiss?: Partial<DismissPolicy>;
  readonly guards?: readonly CloseGuard[];
  /** A label for devtools, `data-*` hooks and registries (`"edit-user"`). Not unique, not an id. */
  readonly name?: string | null;
}
/** One entry as the outside world sees it: an immutable snapshot, replaced when anything on it changes. */
export interface OverlayEntry<R = unknown> {
  readonly id: OverlayId;
  readonly kind: OverlayKind;
  readonly modal: ModalMode;
  readonly parentId: OverlayId | null;
  readonly opener: OpenerRef;
  readonly driver: OverlayDriver;
  readonly name: string | null;
  readonly status: OverlayStatus;
  /** True while `setBusy(true)` holds or any `run` is in flight. */
  readonly busy: boolean;
  /** The last `run` failure, cleared when the next `run` starts. `undefined` when none. */
  readonly error: unknown;
  readonly dismiss: DismissPolicy;
  readonly guards: readonly CloseGuard[];
  /** Why it closed; null while active. */
  readonly closeReason: CloseReason | null;
  readonly result: Promise<OverlayResult<R>>;
}
/**
 * The opener's grip on one entry. Resolution with a value lives HERE, not on
 * the stack by id: only the code that opened the entry knows `R`, so this is
 * the one place a value can be type-checked against the result type.
 */
export interface OverlayTicket<R> {
  readonly id: OverlayId;
  readonly result: Promise<OverlayResult<R>>;
  /** Sugar: the value when resolved, else `undefined`. */
  value(): Promise<R | undefined>;
  /** Closes with `resolved`: guards are not asked (resolving is the overlay's decision); descendants close with `parent`. False when no longer active. */
  resolve(value: R): boolean;
  /** `requestClose` for this entry; default reason `programmatic`. */
  close(reason?: DismissReason): Promise<boolean>;
}
/** Construction options for `createOverlayStack`; every field optional so the core has no DOM or UI dependency. */
export interface StackOptions {
  /** Id factory; default a per-stack counter. */
  readonly createId?: OverlayIdFactory;
  /**
   * Renders a guard's `{ confirm }` verdict. Without it a confirm verdict is a
   * configuration error and the close request rejects (loudly), rather than
   * silently blocking or silently discarding the user's changes.
   */
  readonly confirm?: GuardConfirmer;
  /** The last stop of the return-focus walk (the binding passes `document.body`). */
  readonly fallbackFocus?: FocusTarget | null;
  /** The layer model to drive; default a new one. Pass one to share it with parts that registered before the stack existed. */
  readonly layers?: DismissLayers<string>;
}
/** The framework-free overlay stack: the single owner of open order, parentage, close reasons and return focus. */
export interface OverlayStack {
  /**
   * The dismiss-layer model this stack drives: one layer per entry, nested by `parentId`. Parts outside
   * the stack (ui's standalone Dialog and Popover, through `useDismissLayer`) register in it too, so
   * "top-most layer wins Escape and outside press" holds across both.
   */
  readonly layers: DismissLayers<string>;
  open<R>(spec: EntrySpec): OverlayTicket<R>;
  /**
   * The one funnel for every non-resolve close. Resolves true when the entry
   * (and its descendants) closed — or was already closing — and false when it
   * stays open (refused gesture, busy, veto, declined confirm) or the id is unknown.
   * Rejects only when a guard threw or a confirm was asked with no `confirm` option.
   */
  requestClose(id: OverlayId, reason: DismissReason): Promise<boolean>;
  /** Routes a gesture to the top active entry (the binding's global Escape/Back handler). False when nothing is open. */
  dismissTop(reason: PolicyReason): Promise<boolean>;
  /** Closes `id` with `replaced` (guards asked) and opens `spec` in its place, inheriting its parent and opener chain. Null when the close was refused. */
  replace<R>(id: OverlayId, spec: EntrySpec): Promise<OverlayTicket<R> | null>;
  /** `opening` → `open`: the binding calls it when the enter animation finished. */
  markOpen(id: OverlayId): void;
  setBusy(id: OverlayId, busy: boolean): void;
  /** Runs `fn` with the entry busy; a throw lands in `error`, busy clears, and the throw propagates. */
  run<T>(id: OverlayId, fn: () => Promise<T>): Promise<T>;
  addGuard(id: OverlayId, guard: CloseGuard): () => void;
  /**
   * Registers the body's view stack for `escape: "back-first"` (O9). `stepBack`
   * goes back one view and returns true, or returns false at the first view (the
   * Escape then closes as usual). The latest registration wins; the returned
   * function unregisters it.
   */
  addStepBack(id: OverlayId, stepBack: () => boolean): () => void;
  /**
   * Registers what an outside press does under `outside: "resolve"` (O12),
   * usually resolving with the draft. The latest registration wins; the returned
   * function unregisters it.
   */
  addOutsideCommit(id: OverlayId, commit: () => void): () => void;
  /** Any of the entry's own guards reports dirty. */
  isDirty(id: OverlayId): boolean;
  /** The entry's content element, the return-focus destination for its children while it stays open. */
  setContentTarget(id: OverlayId, target: FocusTarget | null): void;
  /** Where focus should go when `id` closes (the opener-chain walk). Call it before `settle`, which forgets the entry. */
  returnFocusTarget(id: OverlayId): FocusTarget | null;
  /**
   * Removes the entry and its descendants (the exit animation finished, or the
   * binding unmounted). On a still-active entry it first dismisses the subtree
   * with `programmatic` without asking guards: the UI is already gone, so there
   * is nothing left to protect.
   */
  settle(id: OverlayId): void;
  get(id: OverlayId): OverlayEntry | null;
  /** The top active (`opening`/`open`) entry, optionally among those matching `filter`. */
  top(filter?: (entry: OverlayEntry) => boolean): OverlayEntry | null;
  /** Every entry still in the stack (including `closing`), in open order = paint order. */
  entries(): readonly OverlayEntry[];
  /** Same as `entries()`; named for `useSyncExternalStore`. */
  getSnapshot(): readonly OverlayEntry[];
  subscribe(listener: () => void): () => void;
}
/** Creates one stack. One per `OverlayProvider`; tests create their own. */
export declare function createOverlayStack(options?: StackOptions): OverlayStack;
//#endregion