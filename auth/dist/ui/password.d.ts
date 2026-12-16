import { PasswordPolicy, RuleResult, StrengthEstimator, StrengthResult, StrengthScore } from "../core/password.js";
import "../core/index.js";
import { ReactNode } from "react";
import { LabelSlotProps } from "@kitora/form/fields";
import { PasswordInputProps } from "@kitora/ui/password-input";
//#region src/ui/password.d.ts
/**
 * `@kitora/ui`'s `PasswordInput`, compact (13px) and wired to the enclosing `<AuthField>` (label,
 * hint or error, invalid state), as `AuthInput` is for a text input. The Caps Lock hint is on by
 * default here, as auth forms always had it; pass `capsLockHint={false}` on a confirm field.
 * Outside a field, use `PasswordInput` from `@kitora/ui/password-input` directly: auth does not
 * re-export it, so a bare input can never sit in an `<AuthField>` without its label wiring. For your
 * own markup, `usePasswordReveal` gives the same behaviour as prop getters.
 */
export declare function AuthPasswordInput({ capsLockHint, className, ...props }: PasswordInputProps): import("react/jsx-runtime").JSX.Element;
/** Bar colour per score; a host restyles through `classNames.bar` or the `data-score` attribute. */
export declare const STRENGTH_BAR_CLASS: { readonly [S in StrengthScore]: string; };
/** Four segments and a label. `null` strength (not computed yet) renders empty. */
export interface PasswordStrengthMeterProps {
  /** The estimate to show; null before one is computed renders an empty meter. */
  readonly strength: StrengthResult | null;
  /** Classes for the meter's outer element. */
  readonly className?: string;
  /** Classes for the bar row, each bar, the score label and the feedback line. */
  readonly classNames?: {
    readonly bars?: string;
    readonly bar?: string;
    readonly label?: string;
    readonly feedback?: string;
  };
  /**
   * Whether the estimator's warning shows under the bars.
   * @default true
   */
  readonly showFeedback?: boolean;
  /** Replaces the score label ("Strong"). */
  readonly renderLabel?: (strength: StrengthResult) => ReactNode;
}
/** A four-segment strength meter with the score's label, and the estimator's warning below. */
export declare function PasswordStrengthMeter({ strength, className, classNames, showFeedback, renderLabel }: PasswordStrengthMeterProps): import("react/jsx-runtime").JSX.Element;
/** The policy as a checklist, ticking live. */
export interface PasswordChecklistProps {
  /** The policy's per-rule results, from `usePasswordStrength` or `checkPolicy`. */
  readonly rules: readonly RuleResult[];
  /** Classes for the list. */
  readonly className?: string;
  /** Classes for each row and its tick or cross icon. */
  readonly classNames?: {
    readonly item?: string;
    readonly icon?: string;
  };
  /** Replaces one row's content (the icon and label); the `<li>` and its `data-passed` stay. */
  readonly renderRule?: (rule: RuleResult) => ReactNode;
}
/** The password policy as a list of rules, each ticked once the typed value passes it. */
export declare function PasswordChecklist({ rules, className, classNames, renderRule }: PasswordChecklistProps): import("react/jsx-runtime").JSX.Element;
export interface NewPasswordFieldProps extends LabelSlotProps {
  /** The typed password. */
  readonly value: string;
  /** Called on every keystroke, with the new value. */
  readonly onValueChange: (value: string) => void;
  /**
   * The field's label.
   * @default "Password"
   */
  readonly label?: ReactNode;
  /** A line under the field, while there is no error (the meter and checklist stay). */
  readonly hint?: ReactNode;
  /** The input's placeholder. */
  readonly placeholder?: string;
  /**
   * The input's `name`.
   * @default "new-password"
   */
  readonly name?: string;
  /** The error under the field; marks it invalid. */
  readonly error?: string;
  /** The rules to check; the provider's policy, then `DEFAULT_PASSWORD_POLICY`, when omitted. */
  readonly policy?: PasswordPolicy;
  /** The strength estimator; the provider's, then `estimateStrength`, when omitted. */
  readonly estimator?: StrengthEstimator;
  /** Name, email…: words the password should not contain. */
  readonly userInputs?: readonly string[];
  /** Which helpers show. Default both. */
  readonly show?: {
    readonly meter?: boolean;
    readonly checklist?: boolean;
  };
  /** Told whether the password is acceptable, as it changes. */
  readonly onAcceptableChange?: (acceptable: boolean) => void;
  /** Whether the input takes focus on mount. */
  readonly autoFocus?: boolean;
  /** Classes for the field. */
  readonly className?: string;
  /** Classes for the input, the meter and the checklist. */
  readonly classNames?: {
    readonly input?: string;
    readonly meter?: string;
    readonly checklist?: string;
  };
}
/** Password + meter + checklist, for sign-up, reset and change password. */
export declare function NewPasswordField({ value, onValueChange, label, hint, placeholder, name, error, policy, estimator, userInputs, show, onAcceptableChange, autoFocus, className, classNames, ...slots }: NewPasswordFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion