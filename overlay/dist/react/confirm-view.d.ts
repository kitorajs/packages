import { ConfirmSpec } from "../core/guard.js";
import "../core/index.js";
//#region src/react/confirm-view.d.ts
/** Copy already resolved against the `overlay.*` catalog, plus the two answers. */
export interface GuardConfirmViewProps {
  /** Heading of the confirm. */
  readonly title: string;
  /** Body text explaining what will be lost. */
  readonly description: string;
  /** Text of the button that lets the close go ahead. */
  readonly confirmLabel: string;
  /** Text of the button that keeps the overlay open. */
  readonly cancelLabel: string;
  /** Whether the confirm action is destructive; the view styles it as such. */
  readonly destructive: boolean;
  /** Let the guarded close go ahead. */
  readonly onConfirm: () => void;
  /** Keep the guarded overlay open. */
  readonly onCancel: () => void;
}
/** The spec a guard returned → props, gaps filled from the catalog. */
export interface ConfirmCopy {
  readonly confirmTitle: string;
  readonly confirmDescription: string;
  readonly confirmDiscard: string;
  readonly confirmCancel: string;
}
/** Turns the spec a guard returned into view props, filling each missing field from the message catalog; `destructive` falls back to true. */
export declare function confirmViewCopy(spec: ConfirmSpec, messages: ConfirmCopy): Omit<GuardConfirmViewProps, "onConfirm" | "onCancel">;
/** Unstyled default guard confirm: a heading, a description, and cancel and confirm buttons. Replace it with `OverlayProvider confirmView`. */
export declare function DefaultGuardConfirmView({ title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel }: GuardConfirmViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion