import { DismissReason } from "./vocabulary.js";
import { OverlayId } from "./ids.js";
//#region src/core/guard.d.ts
/** One close attempt as a guard sees it. Never `resolved`: resolving is the overlay's own decision. */
export interface CloseAttempt {
  readonly id: OverlayId;
  /** `parent` when the guarded entry is closing because an ancestor is. */
  readonly reason: DismissReason;
}
/**
 * Copy for the nested confirm a guard asks for. Every field is optional: the
 * binding fills gaps from the `overlay.*` message catalog, so the core
 * never ships English.
 */
export interface ConfirmSpec {
  readonly title?: string;
  readonly description?: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  /** Styles the confirm action as destructive and starts focus on cancel. */
  readonly destructive?: boolean;
}
/** A guard's answer: let it close, refuse, or ask the user (allow on yes). */
export type GuardVerdict = "allow" | "block" | {
  readonly confirm: ConfirmSpec;
};
/** Veto/confirm hook an entry registers for non-resolve closes; the stack asks it only while `dirty()` is true. */
export interface CloseGuard {
  /** Cheap and synchronous: drives `outside: "when-pristine"`, the dirty dot, and whether `check` is asked at all. */
  dirty(): boolean;
  /** Asked once per close attempt while `dirty()` is true. May be async; a throw vetoes the close and rejects the request. */
  check(attempt: CloseAttempt): GuardVerdict | Promise<GuardVerdict>;
}
/**
 * What the stack hands the binding when a guard asked for a confirm. The
 * binding opens its confirm UI as a child of `id` (so Escape on the confirm
 * closes the confirm, not the guarded entry) and answers true for "discard".
 */
export interface GuardConfirmRequest {
  readonly id: OverlayId;
  readonly reason: DismissReason;
  readonly spec: ConfirmSpec;
}
/** The binding's confirm renderer. The core cannot draw UI, so it asks through this one seam. */
export type GuardConfirmer = (request: GuardConfirmRequest) => Promise<boolean>;
/** Narrows a verdict to the confirm branch. */
export declare function isConfirmVerdict(verdict: GuardVerdict): verdict is {
  readonly confirm: ConfirmSpec;
};
//#endregion