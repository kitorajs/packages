//#region src/core/submit-integrity.ts
/** Why a submit was refused as likely automated; canonical list. */
const INTEGRITY_REASONS = {
	/** The hidden trap input was filled (people cannot see it; form-filling bots do). */
	honeypot: "honeypot",
	/** Submitted sooner after the form appeared than a person plausibly can. */
	timing: "timing",
	/** The author's own `check` refused it (a missing CAPTCHA token, a local budget…). */
	check: "check"
};
/** Minimum plausible fill time when none is given, ms: a sub-second submit is almost always a bot. */
const DEFAULT_MIN_FILL_MS = 1200;
/** Name of the hidden trap input when none is given: innocuous-looking, so bots fill it. */
const DEFAULT_HONEYPOT_NAME = "company_url";
/**
* The traps' verdict: `undefined` lets the submit through, a reason refuses it.
* The honeypot wins over timing (a filled trap is the stronger signal).
* Whitespace in the trap counts as empty (some autofill writes a space).
*/
function judgeTraps({ trapValue, elapsedMs, minFillMs }) {
	if (trapValue !== void 0 && trapValue.trim() !== "") return INTEGRITY_REASONS.honeypot;
	if (minFillMs > 0 && elapsedMs < minFillMs) return INTEGRITY_REASONS.timing;
}
//#endregion
export { DEFAULT_HONEYPOT_NAME, DEFAULT_MIN_FILL_MS, INTEGRITY_REASONS, judgeTraps };
