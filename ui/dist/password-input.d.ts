import { InputProps } from "./input.js";
import * as React from "react";
//#region src/password-input.d.ts
/** A strength score: 0 (too short) to 4 (excellent), the number of filled meter segments. */
export type PasswordScore = 0 | 1 | 2 | 3 | 4;
/** What a scorer returns: the score and, optionally, its words (`strengthLabels` wins over them). */
export interface PasswordStrength {
  score: PasswordScore;
  label?: string;
}
/** Scores a password; pass your own (zxcvbn, a server policy) as `scorePassword`. */
export type PasswordScorer = (value: string) => PasswordStrength;
/** The default words per score, index = score. Pass `strengthLabels` to translate them. */
export declare const PASSWORD_STRENGTH_LABELS: readonly [string, string, string, string, string];
/**
 * The default scorer: a length and character-variety heuristic (8 and 12 characters, mixed case, a digit, a symbol),
 * enough for a hint under a sign-up field. It is not a policy; a real policy or a dictionary check plugs in through
 * `scorePassword`.
 */
export declare function scorePasswordStrength(pw: string): PasswordStrength;
/** The default Caps Lock warning; pass `capsLockLabel` to translate it. */
export declare const CAPS_LOCK_LABEL = "Caps Lock is on";
/** The reveal toggle's default names (it is a toggle button, so the name says what a press does). Pass `labels` to translate them. */
export declare const PASSWORD_INPUT_LABELS: {
  readonly show: "Show password";
  readonly hide: "Hide password";
};
/** The reveal toggle's names, one per state (`show`, `hide`); `labels` takes any of them. */
export type PasswordInputLabels = { [K in keyof typeof PASSWORD_INPUT_LABELS]: string; };
export interface PasswordInputRootProps extends React.ComponentProps<'div'> {
  /** Whether the password is shown as text. Set it to control the reveal state; leave it unset for an uncontrolled toggle. */
  revealed?: boolean;
  /** The starting reveal state when uncontrolled. @default false */
  defaultRevealed?: boolean;
  /** Told the new reveal state whenever the toggle is pressed (controlled or not). */
  onRevealedChange?: (revealed: boolean) => void;
}
/**
 * The state holder and outer box of a password field: the reveal state (controlled or not), the Caps Lock state read from
 * the input's key events, the text the meter scores and the ids the input is described by. Writes `data-revealed` and
 * `data-caps-lock` for host styling.
 */
declare function PasswordInputRoot({ revealed: revealedProp, defaultRevealed, onRevealedChange, className, ...props }: PasswordInputRootProps): import("react/jsx-runtime").JSX.Element;
export interface PasswordInputInputProps extends Omit<InputProps, 'type'> {
  /** Classes for the positioning box around the input and its end adornments (the toggle). */
  wrapperClassName?: string;
}
/**
 * The input, masked unless revealed, inside a positioning box whose `children` (the toggle) sit at the inline end. The value
 * is controlled (`value` + `onChange`) or uncontrolled (`defaultValue`, the input keeps its own text); either way the root
 * learns the text for the meter. Its `aria-describedby` joins a surrounding Field's messages, the caller's own ids and the
 * mounted Caps Lock hint and strength text.
 */
declare function PasswordInputInput({ className, wrapperClassName, children, value, onChange, onKeyDown, onKeyUp, ref, 'aria-describedby': describedByProp, ...props }: PasswordInputInputProps): import("react/jsx-runtime").JSX.Element;
export interface PasswordInputToggleProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  /** Translations of the names (default {@link PASSWORD_INPUT_LABELS}). */
  labels?: Partial<PasswordInputLabels>;
  /** Replaces the eye icon; told whether the password is shown. */
  renderIcon?: (revealed: boolean) => React.ReactNode;
}
/** The show / hide toggle: a toggle button (`aria-pressed`) named for what a press does, placed at the input's inline end. */
declare function PasswordInputToggle({ labels, renderIcon, className, onClick, ...props }: PasswordInputToggleProps): import("react/jsx-runtime").JSX.Element;
/** The props of `PasswordInputCapsLockHint`: a `<p>`'s props; children replace the warning text. */
export interface PasswordInputCapsLockHintProps extends React.ComponentProps<'p'> {}
/** A warning shown while Caps Lock is on (read from the input's key events, so it appears once the user types); announced with the input. Children default to {@link CAPS_LOCK_LABEL}. */
declare function PasswordInputCapsLockHint({ className, children, ...props }: PasswordInputCapsLockHintProps): import("react/jsx-runtime").JSX.Element | null;
export interface PasswordInputStrengthProps extends React.ComponentProps<'div'> {
  /** The scorer: a function from the password to a score and label. @default `scorePasswordStrength` */
  scorePassword?: PasswordScorer;
  /** Words per score, index = score; win over the scorer's own label. Default {@link PASSWORD_STRENGTH_LABELS}. */
  strengthLabels?: readonly string[];
}
/**
 * Four segments and the strength words, shown once the field has text. The segments are decoration (`aria-hidden`); the
 * words are a polite live region and part of the input's description, so a screen reader hears the strength as it changes.
 */
declare function PasswordInputStrength({ scorePassword, strengthLabels, className, ...props }: PasswordInputStrengthProps): import("react/jsx-runtime").JSX.Element | null;
export interface PasswordInputProps extends PasswordInputInputProps {
  /** Shows a four-segment strength meter and label under the input once it has a value. */
  showStrength?: boolean;
  /** Whether the password is shown as text. Set it to control the reveal state; leave it unset for an uncontrolled toggle. */
  revealed?: boolean;
  /** The starting reveal state when uncontrolled. @default false */
  defaultRevealed?: boolean;
  /** Told the new reveal state whenever the toggle is pressed (controlled or not). */
  onRevealedChange?: (revealed: boolean) => void;
  /**
   * Shows a warning under the input while Caps Lock is on (read from the key events, so it
   * appears once the user types). Off so existing forms render unchanged.
   * @default false
   */
  capsLockHint?: boolean;
  /** The Caps Lock warning text ({@link CAPS_LOCK_LABEL}). @default "Caps Lock is on" */
  capsLockLabel?: React.ReactNode;
  /** Replaces the eye icon; told whether the password is shown. */
  renderToggleIcon?: (revealed: boolean) => React.ReactNode;
  /** The strength scorer (default {@link scorePasswordStrength}). */
  scorePassword?: PasswordScorer;
  /** Words per strength score, index = score (default {@link PASSWORD_STRENGTH_LABELS}). */
  strengthLabels?: readonly string[];
  /** Translations of the toggle's names (default {@link PASSWORD_INPUT_LABELS}). */
  labels?: Partial<PasswordInputLabels>;
}
/**
 * A password input with a show / hide toggle, optional Caps Lock warning and optional strength
 * meter: the preset composed from `PasswordInputRoot`, `PasswordInputInput`, `PasswordInputToggle`,
 * `PasswordInputCapsLockHint` and `PasswordInputStrength` (compose them yourself to rearrange or restyle a
 * part). The single implementation for every kit: the reveal state is controlled
 * (`revealed` + `onRevealedChange`) or uncontrolled (`defaultRevealed`), and the value is
 * controlled (`value` + `onChange`) or uncontrolled (`defaultValue`). `className` and `ref` go to the
 * input. Root and parts carry `data-slot`, and the root `data-revealed` / `data-caps-lock`, for host styling.
 */
export declare const PasswordInput: React.ForwardRefExoticComponent<Omit<PasswordInputProps, "ref"> & React.RefAttributes<HTMLInputElement>>;
//#endregion
export { PasswordInputCapsLockHint, PasswordInputInput, PasswordInputRoot, PasswordInputStrength, PasswordInputToggle };