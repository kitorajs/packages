//#region src/core/password.d.ts
/** Strength buckets, zxcvbn-compatible so its `score` drops straight in. */
export type StrengthScore = 0 | 1 | 2 | 3 | 4;
/** The label shown for each strength score. */
export declare const STRENGTH_LABELS: { readonly [S in StrengthScore]: string; };
/** A strength estimate: the score, its label, guesses as log10, and advice. */
export interface StrengthResult {
  readonly score: StrengthScore;
  /** A short label for the score. */
  readonly label: string;
  /** Estimated guesses, log10 (zxcvbn's `guesses_log10`). */
  readonly guessesLog10: number;
  /** One-line advice, or null when there is nothing to say. */
  readonly warning: string | null;
  readonly suggestions: readonly string[];
}
/** What an estimator or rule knows about the user beyond the typed value. */
export interface StrengthContext {
  /** Words that make a password weak for THIS user: name, email, product name. */
  readonly userInputs?: readonly string[];
}
/** The strength seam: sync or async (a breached-password API, a lazily loaded zxcvbn). */
export type StrengthEstimator = (password: string, context: StrengthContext) => StrengthResult | Promise<StrengthResult>;
/**
 * The default estimator: brute-force entropy, discounted for repeats,
 * sequences, common passwords and the user's own inputs. Deliberately cheap;
 * swap it for zxcvbn when accuracy matters more than bundle size.
 */
export declare const estimateStrength: StrengthEstimator;
/** One rule of a policy. `test` is pure; `label` is what the checklist shows. */
export interface PasswordRule {
  readonly id: string;
  readonly label: string;
  readonly test: (password: string, context: StrengthContext) => boolean;
}
/** The rules a new password must pass, plus the weakest strength score allowed. */
export interface PasswordPolicy {
  readonly rules: readonly PasswordRule[];
  /**
   * The weakest estimator score allowed (2 is Fair).
   * @default 2
   */
  readonly minScore?: StrengthScore;
}
/** Building blocks for a policy; compose your own list. */
export declare const passwordRules: {
  readonly minLength: (n: number) => PasswordRule;
  readonly maxLength: (n: number) => PasswordRule;
  readonly upperAndLower: () => PasswordRule;
  readonly digit: () => PasswordRule;
  readonly symbol: () => PasswordRule;
  readonly notPersonal: () => PasswordRule;
};
/** The policy the presets use when none is given (NIST 800-63B leaning: length over classes). */
export declare const DEFAULT_PASSWORD_POLICY: PasswordPolicy;
/** One policy rule's outcome for a typed value. */
export interface RuleResult {
  readonly id: string;
  readonly label: string;
  readonly passed: boolean;
}
/** Every rule's outcome, in order. */
export declare function checkPolicy(password: string, policy: PasswordPolicy, context?: StrengthContext): RuleResult[];
/** Whether the password may be submitted: every rule passes and the score is high enough. */
export declare function passwordAcceptable(results: readonly RuleResult[], strength: StrengthResult | null, policy: PasswordPolicy): boolean;
//#endregion