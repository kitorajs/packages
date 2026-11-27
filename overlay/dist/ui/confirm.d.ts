import { GuardConfirmViewProps } from "../react/confirm-view.js";
import { OverlayController } from "../react/controller.js";
import "../react/index.js";
import { PresetProps } from "./preset.js";
import { SurfaceSpec } from "./responsive.js";
import "../index.js";
import { ReactNode } from "react";
//#region src/ui/confirm.d.ts
/** The message of whatever an action threw, or the catalog fallback. */
export declare function errorMessage(error: unknown, fallback: string): string;
export interface ConfirmBodyProps {
  /** The question the confirm asks. */
  readonly title: ReactNode;
  /** Text under the title explaining the consequence. */
  readonly description?: ReactNode;
  /**
   * Whether the action is destructive: destructive tone on it, and initial focus on Cancel (O1).
   * @default false
   */
  readonly destructive?: boolean;
  /** Text of the action button; the catalog's "Confirm" when omitted. */
  readonly confirmLabel?: ReactNode;
  /** Text of the cancel button; the catalog's "Cancel" when omitted. */
  readonly cancelLabel?: ReactNode;
  /** Async work before resolving: busy while pending, inline error + retry on a throw (O2). */
  readonly action?: () => Promise<void>;
  /** The action stays disabled until this exact text is typed (O4). */
  readonly requireText?: string;
}
/** Which of a confirm's controls takes focus when it opens (ModalRoot and the anchored confirm both read `AUTOFOCUS_ATTRIBUTE`). */
export type ConfirmFocus = "cancel" | "action";
/**
 * The confirm model every confirm surface runs on (the modal `ConfirmBody`, the anchored `PopconfirmBody`): the typed-text gate (O4), the
 * async `action` through the controller's `run` (busy refuses every close but `programmatic`, a throw keeps the surface open with an inline
 * error and a retry label, only success resolves `true`), and the ids the fields and the action button share. One model, so the two
 * surfaces cannot drift apart; only their chrome differs.
 */
export declare function useConfirmModel({ action, requireText }: Pick<ConfirmBodyProps, "action" | "requireText">): {
  ctl: OverlayController<boolean>;
  typed: string;
  setTyped: import("react").Dispatch<import("react").SetStateAction<string>>;
  textOk: boolean;
  confirm: () => void;
  showError: boolean;
  inputId: string;
  errorId: string;
  requireText: string | undefined;
};
/** The state and handlers `useConfirmModel` returns, shared by a confirm's fields and buttons. */
export type ConfirmModel = ReturnType<typeof useConfirmModel>;
/** The typed-text field (when `requireText`) and the inline error (after a failed `action`); nothing when neither applies. */
export declare function ConfirmFields({ model }: {
  /** The confirm model from `useConfirmModel`. */
  readonly model: ConfirmModel;
}): import("react/jsx-runtime").JSX.Element;
/** Cancel (closes with `close-button`) and the action (destructive tone when asked; a spinner while busy; "Retry" after a failure). */
export declare function ConfirmButtons({ model, destructive, confirmLabel, cancelLabel, focus }: {
  /** The confirm model from `useConfirmModel`. */
  readonly model: ConfirmModel;
  /** Whether the action button takes the destructive tone. */
  readonly destructive: boolean;
  /** Text of the action button; the catalog's "Confirm" when omitted. */
  readonly confirmLabel?: ReactNode;
  /** Text of the cancel button; the catalog's "Cancel" when omitted. */
  readonly cancelLabel?: ReactNode;
  /** Which button takes focus on open, unless a typed-text field takes it. */
  readonly focus: ConfirmFocus;
}): import("react/jsx-runtime").JSX.Element;
/** The body of a Confirm entry; resolves `true` (after `action` succeeds) or closes with `close-button`. */
export declare function ConfirmBody({ title, description, destructive, confirmLabel, cancelLabel, action, requireText }: ConfirmBodyProps): import("react/jsx-runtime").JSX.Element;
export interface ConfirmProps extends PresetProps<boolean>, ConfirmBodyProps {
  /**
   * How the confirm is presented, fixed or per breakpoint (e.g. `{ base: "bottom-sheet", sm: "center" }` for phones).
   * @default "center"
   */
  readonly surface?: SurfaceSpec;
  /** Called once the user confirmed (and `action`, if any, succeeded). */
  readonly onConfirm?: () => void;
}
/** A preset confirm dialog (`alertdialog`) that resolves `true` once the user confirms and any `action` succeeds. */
export declare function Confirm({ surface: spec, onConfirm, onResult, title, description, destructive, confirmLabel, cancelLabel, action, requireText, ...preset }: ConfirmProps): import("react/jsx-runtime").JSX.Element;
/** The button tones a `Choose` option can take. */
export declare const CHOICE_TONES: readonly ["default", "outline", "destructive"];
/** A `Choose` option's button tone: one of `CHOICE_TONES`. */
export type ChoiceTone = (typeof CHOICE_TONES)[number];
/** One answer of a `Choose`: the value it resolves with and its button. */
export interface ChooseOption<K extends string> {
  /** The value the choice resolves with when this option is picked. */
  readonly value: K;
  /** Text of the option's button. */
  readonly label: ReactNode;
  /**
   * Button tone; one `default` reads as the primary answer.
   * @default "outline"
   */
  readonly tone?: ChoiceTone;
}
export interface ChooseBodyProps<K extends string> {
  /** The question the choice asks. */
  readonly title: ReactNode;
  /** Text under the title. */
  readonly description?: ReactNode;
  /** Rendered left to right; the result is the chosen `value` (O5). */
  readonly options: readonly ChooseOption<K>[];
  /** Dismiss button (closes with `close-button`); `null` hides it. */
  readonly cancelLabel?: ReactNode | null;
  /** Option that gets initial focus; default the first non-destructive one. */
  readonly focus?: K;
}
/** The body of a Choose entry: the heading, a cancel button and one button per option; resolves with the picked `value`. */
export declare function ChooseBody<K extends string>({ title, description, options, cancelLabel, focus }: ChooseBodyProps<K>): import("react/jsx-runtime").JSX.Element;
export interface ChooseProps<K extends string> extends PresetProps<K>, ChooseBodyProps<K> {
  /**
   * How the choice is presented, fixed or per breakpoint.
   * @default "center"
   */
  readonly surface?: SurfaceSpec;
  /** Called with the chosen value. */
  readonly onChoose?: (value: K) => void;
}
/** A preset dialog (`alertdialog`) that asks one question with several answers and resolves with the chosen value (O5). */
export declare function Choose<K extends string>({ surface: spec, onChoose, onResult, title, description, options, cancelLabel, focus, ...preset }: ChooseProps<K>): import("react/jsx-runtime").JSX.Element;
/**
 * The styled "Discard changes?" a dirty guard asks for (`OverlayProvider
 * confirmView`; `OverlayUiProvider` wires it). The runtime renders it inside an
 * `alertdialog` child entry, so it gets ModalRoot's chrome like any Confirm.
 */
export declare function ConfirmView({ title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel }: GuardConfirmViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion