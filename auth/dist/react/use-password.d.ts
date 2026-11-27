import { PasswordPolicy, RuleResult, StrengthEstimator, StrengthResult } from "../core/password.js";
import "../core/index.js";
//#region src/react/use-password.d.ts
/** A typed password's strength, per-rule results, and whether it may be submitted, from {@link usePasswordStrength}. */
export interface PasswordCheck {
  readonly strength: StrengthResult | null;
  readonly rules: readonly RuleResult[];
  /** Every rule passes and the score meets the policy's minimum. */
  readonly acceptable: boolean;
  readonly policy: PasswordPolicy;
}
/** Checks a password as it is typed against the policy and the strength estimator; with an async estimator the last answer wins. */
export declare function usePasswordStrength(password: string, options?: {
  readonly policy?: PasswordPolicy;
  readonly estimator?: StrengthEstimator;
  readonly userInputs?: readonly string[];
}): PasswordCheck;
//#endregion