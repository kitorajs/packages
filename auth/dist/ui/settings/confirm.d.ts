import { ReactNode } from "react";
import { ButtonProps } from "@kitora/ui/button";
//#region src/ui/settings/confirm.d.ts
export interface InlineConfirmProps {
  /** The trigger's label ("Revoke"). */
  readonly children: ReactNode;
  /** The question shown while confirming ("Sign out this device?"). */
  readonly question?: ReactNode;
  /**
   * The confirm button's label.
   * @default "Confirm"
   */
  readonly confirmLabel?: ReactNode;
  /** Called when the confirm button is clicked; may return a promise. */
  readonly onConfirm: () => void | Promise<unknown>;
  /** Whether the action is running: keeps the question open and shows a spinner on the confirm button. */
  readonly pending?: boolean;
  /** Whether the trigger is disabled. */
  readonly disabled?: boolean;
  /**
   * The trigger button's variant.
   * @default "outline"
   */
  readonly variant?: ButtonProps["variant"];
  /** Classes for the trigger and the question group. */
  readonly className?: string;
  /** Whether the question shows, controlled; pair with `onAskingChange`. */
  readonly asking?: boolean;
  /**
   * Whether the question shows at first, uncontrolled.
   * @default false
   */
  readonly defaultAsking?: boolean;
  /** Called when the question opens or closes, with whether it shows. */
  readonly onAskingChange?: (asking: boolean) => void;
}
/** A two-step inline confirm for destructive settings actions: the trigger turns into a question with Confirm and Cancel; Escape cancels. */
export declare function InlineConfirm({ children, question, confirmLabel, onConfirm, pending, disabled, variant, className, asking: askingProp, defaultAsking, onAskingChange }: InlineConfirmProps): import("react/jsx-runtime").JSX.Element;
//#endregion