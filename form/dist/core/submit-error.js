//#region src/core/submit-error.ts
/** Discriminator of the plain JSON shape; a value carrying it is a submit error. */
const SUBMIT_ERROR_KIND = "submit-error";
/** Machine codes the store itself produces (an author's `code` is any string). */
const SUBMIT_ERROR_CODES = {
	/** The submit's `signal` was aborted. */
	aborted: "aborted",
	/** The submit ran past `timeoutMs`. */
	timeout: "timeout",
	/** The handler threw something that is not a SubmitError (wrapped). */
	unknown: "unknown",
	/** HTTP 403 — with `csrf` configured the store refreshes the token and retries once. */
	forbidden: "forbidden",
	/** HTTP 429 — `retryAfterMs` says how long; the store cools down until then. */
	rateLimited: "rate_limited",
	/** HTTP 409 / 412 — someone else saved first; `theirs` is their record. */
	conflict: "conflict",
	/** HTTP 422 — the server's field messages. */
	validation: "validation",
	/** Any other non-2xx answer. */
	http: "http",
	/** Refused on the client before sending: a submit gate (`<Form integrity>`'s honeypot / timing trap / check) said no. */
	integrity: "integrity"
};
/** The HTTP statuses the submit-recovery paths branch on. */
const HTTP_STATUS = {
	forbidden: 403,
	conflict: 409,
	preconditionFailed: 412,
	unprocessable: 422,
	tooManyRequests: 429,
	/** First server-error status: 5xx answers are retryable. */
	serverError: 500
};
/** Wait used for a 429 that names no `Retry-After` (ms). Long enough not to hammer a limiter, short enough to read. */
const DEFAULT_RETRY_AFTER_MS = 5e3;
const MS_PER_SECOND = 1e3;
/** Default form-level text when a SubmitError carries only field messages. */
const SUBMIT_ERROR_DEFAULT_MESSAGE = "The form could not be submitted";
/**
* A submit failure with field messages. Throw it from `onSubmit` (or return its
* JSON from a server action). `T` types `fields` keys against the form's paths.
*/
var SubmitError = class SubmitError extends Error {
	kind = SUBMIT_ERROR_KIND;
	fields;
	code;
	retryable;
	conflict;
	status;
	retryAfterMs;
	theirs;
	constructor(init, opts) {
		super(init.message ?? "The form could not be submitted", opts);
		this.name = "SubmitError";
		const fields = {};
		for (const [k, v] of Object.entries(init.fields ?? {})) if (typeof v === "string") fields[k] = v;
		this.fields = fields;
		this.code = init.code;
		this.retryable = init.retryable ?? false;
		this.conflict = init.conflict ?? false;
		this.status = init.status;
		this.retryAfterMs = init.retryAfterMs;
		this.theirs = init.theirs;
	}
	/** The plain JSON shape (`JSON.stringify` calls this). */
	toJSON() {
		const out = {
			kind: SUBMIT_ERROR_KIND,
			message: this.message,
			fields: this.fields,
			retryable: this.retryable,
			conflict: this.conflict
		};
		if (this.code !== void 0) out.code = this.code;
		if (this.status !== void 0) out.status = this.status;
		if (this.retryAfterMs !== void 0) out.retryAfterMs = this.retryAfterMs;
		if (this.theirs !== void 0) out.theirs = this.theirs;
		return out;
	}
	/** Rehydrate a SubmitError (or its JSON shape) into an instance. */
	static from(x) {
		if (x instanceof SubmitError) return x;
		return new SubmitError({
			message: x.message,
			fields: x.fields,
			code: x.code,
			retryable: x.retryable,
			conflict: x.conflict,
			status: x.status,
			retryAfterMs: x.retryAfterMs,
			theirs: x.theirs
		});
	}
};
const isRecord = (x) => typeof x === "object" && x !== null;
/** Structural check: a {@link SubmitError} instance or its plain JSON shape (field messages must be strings). */
function isSubmitError(x) {
	if (x instanceof SubmitError) return true;
	if (!isRecord(x) || x.kind !== "submit-error" || typeof x.message !== "string") return false;
	const fields = x.fields;
	const optionalNumber = (v) => v === void 0 || typeof v === "number" && Number.isFinite(v);
	return isRecord(fields) && Object.values(fields).every((v) => typeof v === "string") && optionalNumber(x.status) && optionalNumber(x.retryAfterMs);
}
/**
* `Retry-After` in ms: delta-seconds or an HTTP date (measured from `now`).
* `undefined` when absent or unreadable; never negative.
*/
function parseRetryAfter(header, now = Date.now()) {
	if (header == null || header.trim() === "") return void 0;
	const trimmed = header.trim();
	if (/^\d+$/.test(trimmed)) return Number(trimmed) * MS_PER_SECOND;
	const at = Date.parse(trimmed);
	return Number.isNaN(at) ? void 0 : Math.max(0, at - now);
}
/**
* Turn a non-2xx response into the {@link SubmitError} the store knows how to
* recover from. Body convention, all optional:
* `{ message?: string, fields?: { [path]: string }, current?: <the record> }`
* (`current` is the server's version of the record on a 409/412). Use it in a
* submit handler: `if (!res.ok) throw await submitErrorFromResponse(res)`.
*
* - 403 → `forbidden` (the CSRF retry hook)
* - 409 / 412 → `conflict: true`, `theirs` = `current`
* - 422 → `validation` with `fields`
* - 429 → `rate_limited`, retryable, `retryAfterMs` from `Retry-After` (default {@link DEFAULT_RETRY_AFTER_MS})
* - 5xx → `http`, retryable; anything else → `http`
*/
async function submitErrorFromResponse(res, opts = {}) {
	let body;
	try {
		body = res.json ? await res.json() : void 0;
	} catch {
		body = void 0;
	}
	const b = isRecord(body) ? body : {};
	const message = typeof b.message === "string" ? b.message : void 0;
	const fields = {};
	if (isRecord(b.fields)) {
		for (const [k, v] of Object.entries(b.fields)) if (typeof v === "string") fields[k] = v;
	}
	const status = res.status;
	const base = {
		message,
		fields,
		status
	};
	if (status === HTTP_STATUS.forbidden) return new SubmitError({
		...base,
		code: SUBMIT_ERROR_CODES.forbidden
	});
	if (status === HTTP_STATUS.conflict || status === HTTP_STATUS.preconditionFailed) return new SubmitError({
		...base,
		code: SUBMIT_ERROR_CODES.conflict,
		conflict: true,
		theirs: b.current
	});
	if (status === HTTP_STATUS.unprocessable) return new SubmitError({
		...base,
		code: SUBMIT_ERROR_CODES.validation
	});
	if (status === HTTP_STATUS.tooManyRequests) {
		const retryAfterMs = parseRetryAfter(res.headers.get("retry-after"), opts.now) ?? 5e3;
		return new SubmitError({
			...base,
			code: SUBMIT_ERROR_CODES.rateLimited,
			retryable: true,
			retryAfterMs
		});
	}
	return new SubmitError({
		...base,
		code: SUBMIT_ERROR_CODES.http,
		retryable: status >= HTTP_STATUS.serverError
	});
}
//#endregion
export { DEFAULT_RETRY_AFTER_MS, HTTP_STATUS, SUBMIT_ERROR_CODES, SUBMIT_ERROR_DEFAULT_MESSAGE, SUBMIT_ERROR_KIND, SubmitError, isSubmitError, parseRetryAfter, submitErrorFromResponse };
