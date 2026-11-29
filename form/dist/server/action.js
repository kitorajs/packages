import { SUBMIT_ERROR_CODES, SubmitError, isSubmitError } from "../core/submit-error.js";
import { createFormStore } from "../core/store.js";
import { decodeFormData } from "./decode.js";
import { applyIntent, formIntent } from "./intent.js";
import { applyCompositePosts } from "./composite.js";
//#region src/server/action.ts
const isStandardSchema = (s) => "~standard" in s;
/**
* Validate `values` against a definition (or schema) exactly as the client
* would, with no React. Use it in a REST handler, tRPC procedure or test:
* `if (!res.valid) return json({ issues: res.issues }, { status: 422 })`.
*/
async function validateValues(source, values, opts = {}) {
	const def = isStandardSchema(source) ? void 0 : source;
	const schema = isStandardSchema(source) ? source : opts.schema;
	const store = createFormStore({
		defaultValues: values,
		model: def,
		registry: opts.registry,
		loaders: opts.loaders,
		schema,
		toSubmit: opts.toSubmit,
		messages: opts.messages,
		translate: opts.translate
	});
	try {
		const res = await store.validate();
		if (!res.valid) return {
			valid: false,
			issues: res.issues.map((i) => ({
				path: i.path,
				message: i.message
			}))
		};
		return {
			valid: true,
			issues: [],
			payload: store.serialize()
		};
	} finally {
		store.destroy();
	}
}
/** Files cannot travel back in a FormState (and a browser cannot re-fill a file input): drop them from echoed values. */
function withoutFiles(v) {
	if (typeof Blob !== "undefined" && v instanceof Blob) return void 0;
	if (Array.isArray(v)) return v.map(withoutFiles).filter((x) => x !== void 0);
	if (typeof v === "object" && v !== null) {
		const out = {};
		for (const [k, x] of Object.entries(v)) {
			const y = withoutFiles(x);
			if (y !== void 0) out[k] = y;
		}
		return out;
	}
	return v;
}
function echo(values) {
	const out = {};
	for (const [k, v] of Object.entries(values)) {
		const kept = withoutFiles(v);
		if (kept !== void 0) out[k] = kept;
	}
	return out;
}
function issuesOf(err) {
	return Object.entries(err.fields).map(([path, message]) => ({
		path,
		message
	}));
}
/**
* Build a server action for a form: decodes the post, applies an
* `$intent` (array add/remove without JS) or validates with the definition,
* calls `handler` with the typed payload, and returns a serializable
* {@link FormState} that `useForm({ serverState })` merges on the client.
*
* Invariant: the handler runs only for a valid post, never for an intent.
*/
function handleFormAction(source, handler, opts = {}) {
	const def = isStandardSchema(source) ? void 0 : source;
	return async (_prev, formData) => {
		const decoded = decodeFormData(formData, def, opts.decode);
		const values = def ? applyCompositePosts(def, decoded, formData, opts) : decoded;
		const intent = formIntent(formData);
		if (intent !== void 0) return {
			status: "idle",
			values: echo(def ? applyIntent(def, values, intent) : values),
			issues: []
		};
		const checked = await validateValues(source, values, opts);
		if (!checked.valid || checked.payload === void 0) return {
			status: "invalid",
			values: echo(values),
			issues: checked.issues
		};
		try {
			const result = await handler(checked.payload);
			return {
				status: "success",
				values: echo(values),
				issues: [],
				result
			};
		} catch (e) {
			if (isSubmitError(e)) {
				const err = SubmitError.from(e).toJSON();
				return {
					status: err.conflict ? "conflict" : "error",
					values: echo(values),
					issues: issuesOf(err),
					error: err
				};
			}
			opts.onError?.(e);
			const err = new SubmitError({ code: SUBMIT_ERROR_CODES.unknown }).toJSON();
			return {
				status: "error",
				values: echo(values),
				issues: [],
				error: err
			};
		}
	};
}
//#endregion
export { handleFormAction, validateValues };
