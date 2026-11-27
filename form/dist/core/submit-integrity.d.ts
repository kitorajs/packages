//#region src/core/submit-integrity.d.ts
/** Why a submit was refused as likely automated; canonical list. */
export declare const INTEGRITY_REASONS: {
  /** The hidden trap input was filled (people cannot see it; form-filling bots do). */
  readonly honeypot: "honeypot";
  /** Submitted sooner after the form appeared than a person plausibly can. */
  readonly timing: "timing";
  /** The author's own `check` refused it (a missing CAPTCHA token, a local budget…). */
  readonly check: "check";
};
/** Why a submit was refused as likely bot traffic (see {@link INTEGRITY_REASONS}). */
export type IntegrityReason = (typeof INTEGRITY_REASONS)[keyof typeof INTEGRITY_REASONS];
/** Minimum plausible fill time when none is given, ms: a sub-second submit is almost always a bot. */
export declare const DEFAULT_MIN_FILL_MS = 1200;
/** Name of the hidden trap input when none is given: innocuous-looking, so bots fill it. */
export declare const DEFAULT_HONEYPOT_NAME = "company_url";
/** What `judgeTraps` weighs: the honeypot value, the fill time and the minimum plausible fill time. */
export interface TrapInput {
  /** What the trap input holds (`""` / `undefined` when untouched or when the honeypot is off). */
  trapValue: string | undefined;
  /** Time since the form appeared, ms. */
  elapsedMs: number;
  /** Minimum plausible fill time, ms; `0` turns the timing trap off. */
  minFillMs: number;
}
/**
 * The traps' verdict: `undefined` lets the submit through, a reason refuses it.
 * The honeypot wins over timing (a filled trap is the stronger signal).
 * Whitespace in the trap counts as empty (some autofill writes a space).
 */
export declare function judgeTraps({ trapValue, elapsedMs, minFillMs }: TrapInput): IntegrityReason | undefined;
//#endregion