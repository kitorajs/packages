import { fromJSONSchema, pointerTokens } from "./json-schema.js";
//#region src/sources/openapi.ts
/** HTTP methods an OpenAPI path item may hold operations under. Canonical list. */
const HTTP_METHODS = [
	"get",
	"put",
	"post",
	"delete",
	"options",
	"head",
	"patch",
	"trace"
];
/** The media type whose schema becomes the form. */
const JSON_MEDIA_TYPE = "application/json";
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Follow a local `$ref` inside the spec (a request body may itself be a reference). */
function resolveIn(spec, x) {
	if (!isRecord(x) || typeof x.$ref !== "string") return x;
	let cur = spec;
	for (const t of pointerTokens(x.$ref)) cur = isRecord(cur) ? cur[t] : void 0;
	return cur;
}
function findOperation(spec, operationId) {
	const paths = spec.paths;
	if (!isRecord(paths)) return void 0;
	for (const [path, item] of Object.entries(paths)) {
		if (!isRecord(item)) continue;
		for (const method of HTTP_METHODS) {
			const op = item[method];
			if (isRecord(op) && op.operationId === operationId) return {
				endpoint: {
					method,
					path
				},
				op
			};
		}
	}
}
/**
* The form of an OpenAPI operation's JSON request body. Throws when the
* operation or its JSON body does not exist (a typo must not render an empty form).
*/
function fromOpenAPI(spec, opts) {
	const found = findOperation(spec, opts.operation);
	if (!found) throw new Error(`form-sources: no OpenAPI operation "${opts.operation}"`);
	const body = resolveIn(spec, found.op.requestBody);
	const content = isRecord(body) && isRecord(body.content) ? body.content[JSON_MEDIA_TYPE] : void 0;
	const schema = isRecord(content) && isRecord(content.schema) ? content.schema : void 0;
	if (!schema) throw new Error(`form-sources: operation "${opts.operation}" has no ${JSON_MEDIA_TYPE} request body schema`);
	const doc = {
		...schema,
		components: spec.components
	};
	return {
		...fromJSONSchema(doc, opts),
		endpoint: found.endpoint
	};
}
/** A JSON Pointer (`#/items/0/sku` or `/items/0/sku`) as a dot path (`items.0.sku`). */
function pointerToPath(pointer) {
	return pointerTokens(pointer).join(".");
}
/**
* RFC 9457 problem details → field issues. Reads `errors[]` (`pointer` +
* `detail`/`message`) and the RFC 7807 example's `invalid-params[]` (`name` +
* `reason`); with neither, the problem's `detail` (or `title`) becomes one
* form-level issue. Anything that is not a problem object yields none.
*/
function problemDetailsToIssues(body) {
	if (!isRecord(body)) return [];
	const out = [];
	const text = (e) => typeof e.detail === "string" ? e.detail : typeof e.message === "string" ? e.message : void 0;
	if (Array.isArray(body.errors)) for (const e of body.errors) {
		if (!isRecord(e)) continue;
		const message = text(e);
		if (message !== void 0) out.push({
			path: typeof e.pointer === "string" ? pointerToPath(e.pointer) : "",
			message
		});
	}
	const params = body["invalid-params"];
	if (Array.isArray(params)) {
		for (const p of params) if (isRecord(p) && typeof p.name === "string" && typeof p.reason === "string") out.push({
			path: p.name,
			message: p.reason
		});
	}
	if (out.length > 0) return out;
	const message = typeof body.detail === "string" ? body.detail : typeof body.title === "string" ? body.title : void 0;
	return message === void 0 ? [] : [{
		path: "",
		message
	}];
}
//#endregion
export { HTTP_METHODS, JSON_MEDIA_TYPE, fromOpenAPI, pointerToPath, problemDetailsToIssues };
