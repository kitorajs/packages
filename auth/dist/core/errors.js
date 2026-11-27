//#region src/core/errors.ts
/** Closed set of failure codes the presets understand. Adapters map their backend's errors onto these. */
const AUTH_ERROR_CODES = [
	"invalid-credentials",
	"account-locked",
	"email-taken",
	"email-not-verified",
	"weak-password",
	"invalid-code",
	"expired",
	"rate-limited",
	"not-found",
	"forbidden",
	"network",
	"unknown"
];
/** The message shown for each failure code when the error carries none of its own. */
const DEFAULT_ERROR_MESSAGES = {
	"invalid-credentials": "That email and password don't match.",
	"account-locked": "This account is locked. Reset your password to unlock it.",
	"email-taken": "An account with this email already exists.",
	"email-not-verified": "Verify your email address first.",
	"weak-password": "Choose a stronger password.",
	"invalid-code": "That code isn't right. Check it and try again.",
	expired: "This link or code has expired. Request a new one.",
	"rate-limited": "Too many attempts. Wait a moment and try again.",
	"not-found": "We couldn't find that.",
	forbidden: "You don't have permission to do that.",
	network: "Couldn't reach the server. Check your connection.",
	unknown: "Something went wrong. Try again."
};
/** A successful result holding `value`. */
const ok = (value) => ({
	ok: true,
	value
});
/** A successful result with no value, for calls that only succeed or fail. */
const okVoid = {
	ok: true,
	value: void 0
};
/** A failed result with `code`, plus any message, field or retry delay in `extra`. */
const fail = (code, extra = {}) => ({
	ok: false,
	error: {
		code,
		...extra
	}
});
/** The message to show for an error: its own, else the default for its code. */
function errorMessage(error, messages = {}) {
	return error.message ?? messages[error.code] ?? DEFAULT_ERROR_MESSAGES[error.code];
}
//#endregion
export { AUTH_ERROR_CODES, DEFAULT_ERROR_MESSAGES, errorMessage, fail, ok, okVoid };
