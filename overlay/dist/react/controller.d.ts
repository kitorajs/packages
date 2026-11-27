import { DismissReason, OverlayStatus } from "../core/vocabulary.js";
import { OverlayId } from "../core/ids.js";
import { CloseGuard, ConfirmSpec } from "../core/guard.js";
import { OverlayEntry } from "../core/stack.js";
import "../core/index.js";
//#region src/react/controller.d.ts
/** The reasons body code may close with; gestures come from the renderer, structural reasons from the stack. */
export type ControllerCloseReason = Extract<DismissReason, "close-button" | "programmatic">;
/** What an overlay body gets from `useOverlay<R>()`: its status, busy/error state and the ways to finish. */
export interface OverlayController<R> {
  readonly id: OverlayId;
  /** `closed` once the entry left the stack (the body is about to unmount). */
  readonly status: OverlayStatus;
  /** True while `setBusy(true)` holds or a `run` is in flight: every reason but `programmatic` is refused. */
  readonly busy: boolean;
  /** The last `run` failure; cleared when the next `run` starts. */
  readonly error: unknown;
  /** Closes with `resolved` and the value (guards are not asked). False when no longer active. */
  resolve(value: R): boolean;
  /** Default reason `close-button`. Resolves false when refused (busy, guard veto, declined confirm). */
  close(reason?: ControllerCloseReason): Promise<boolean>;
  /** Runs `fn` busy; a throw lands in `error`, busy clears, and the throw propagates. */
  run<T>(fn: () => Promise<T>): Promise<T>;
  setBusy(busy: boolean): void;
}
/**
 * The controller of the nearest enclosing overlay. `R` is declared by the
 * caller, like any context value; it must match the opener's result type
 * (`<Overlay onResult>` / `useOverlayScope().open<R>`). Throws outside an overlay.
 */
export declare function useOverlay<R = unknown>(): OverlayController<R>;
/**
 * Registers `guard` on the nearest overlay while mounted. Pass a new
 * object every render freely: the latest one is read at check time, and the
 * registration only changes when the guard switches between set and null.
 */
export declare function useCloseGuard(guard: CloseGuard | null): void;
/**
 * What an outside press does on an entry opened with `dismiss={{ outside:
 * "resolve" }}` (O12): usually `() => ctl.resolve(draft)`, so clicking away
 * saves. The latest function is called; registered while mounted.
 */
export declare function useOutsideCommit(commit: () => void): void;
/**
 * The common guard: dirty while `isDirty()` says so, and then asks the user
 * (copy from `spec`, gaps from the `overlay.*` catalog) before any close.
 */
export declare function dirtyGuard(isDirty: () => boolean, spec?: ConfirmSpec): CloseGuard;
/** Every entry in the provider's stack, in paint order (devtools, a "n open" badge, tests). */
export declare function useOverlayEntries(): readonly OverlayEntry[];
//#endregion