import { SUBMIT_ERROR_CODES, SubmitError } from "./submit-error.js";
//#region src/core/map-errors.ts
/** True for a non-null, non-array object (a JSON record or a class instance). */
const isErrorRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** `x` when it is a non-empty string, else `undefined`. */
const nonEmptyString = (x) => typeof x === "string" && x !== "" ? x : void 0;
/**
* `["lines", 0, "qty"]` → `lines.0.qty`. Leading segments listed in
* `dropLeading` are removed first (a backend that prefixes every field with
* its input argument passes that name); the last segment is never dropped.
* Non-string, non-number segments are ignored; an empty result is `undefined`.
*/
function joinFieldSegments(segments, dropLeading = []) {
	const parts = segments.filter((s) => typeof s === "string" || typeof s === "number").map(String);
	while (parts.length > 1 && dropLeading.includes(parts[0])) parts.shift();
	return parts.length ? parts.join(".") : void 0;
}
/**
* The GraphQL response envelope (`{ errors?, data? }`, per the GraphQL spec)
* inside `input`: the response itself, or a client error that carries it on
* `.response` (graphql-request's `ClientError` and similar wrappers).
*/
function graphQLResponseOf(input) {
	if (typeof input !== "object" || input === null || Array.isArray(input)) return void 0;
	const response = Reflect.get(input, "response");
	if (isErrorRecord(response) && ("errors" in response || "data" in response)) return response;
	if (isErrorRecord(input) && ("errors" in input || "data" in input)) return input;
}
/**
* The backend-neutral default: ONE form-level issue carrying the server's own
* words. Reads, in order, the first `errors[].message` of a GraphQL response
* (the spec's shape — field locations are NOT read, that is a convention), then
* a thrown Error's (or `{ message }` object's) `message`. Recognises nothing
* else, so a clean payload maps to `undefined`.
*/
const messageSource = (input) => {
	const errors = graphQLResponseOf(input)?.errors;
	if (Array.isArray(errors) && errors.length > 0) {
		const first = errors.find(isErrorRecord);
		const message = first ? nonEmptyString(first.message) : void 0;
		if (message) return [{ message }];
	}
	const message = isErrorRecord(input) ? nonEmptyString(Reflect.get(input, "message")) : void 0;
	return message ? [{ message }] : void 0;
};
/** What `mapErrors` tries when no `sources` are passed: the server's message, form-level. */
const DEFAULT_ERROR_SOURCES = [messageSource];
function translate(field, opts) {
	const map = opts.paths;
	if (typeof map === "function") return map(field) ?? void 0;
	if (map && field in map) return map[field] ?? void 0;
	if (opts.known && !opts.known.some((k) => k === field)) return void 0;
	return field;
}
/**
* Turn a server failure into a {@link SubmitError}, or `undefined` when no
* source recognised it or it carried no issues (a clean payload).
* Field issues go to `fields` (first message per path wins); form-level and
* unmapped issues join into `message`. `code` = the first issue's code, or
* `validation` when every issue landed on a field.
*
* In an `onSubmit`: `const err = mapErrors(res, { sources, paths }); if (err) throw err`.
*/
function mapErrors(input, opts = {}) {
	let raw;
	for (const source of opts.sources ?? DEFAULT_ERROR_SOURCES) {
		raw = source(input);
		if (raw !== void 0) break;
	}
	if (!raw || raw.length === 0) return void 0;
	const fields = {};
	const formLevel = [];
	for (const issue of raw) {
		const path = issue.field === void 0 ? void 0 : translate(issue.field, opts);
		if (path !== void 0 && issue.message) {
			if (!(path in fields)) fields[path] = issue.message;
		} else if (issue.message && !formLevel.includes(issue.message)) formLevel.push(issue.message);
	}
	const code = raw.find((i) => i.code)?.code ?? (formLevel.length === 0 ? SUBMIT_ERROR_CODES.validation : void 0);
	return new SubmitError({
		message: formLevel.length ? formLevel.join(" ") : opts.message,
		fields,
		code
	}, { cause: input });
}
//#endregion
export { DEFAULT_ERROR_SOURCES, graphQLResponseOf, isErrorRecord, joinFieldSegments, mapErrors, messageSource, nonEmptyString };
