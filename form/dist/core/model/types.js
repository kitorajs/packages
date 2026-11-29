//#region src/core/model/types.ts
/** Built-in rule names, defined once so the runtime switch and the JSON loader agree. */
const BUILTIN_RULES = [
	"minLength",
	"maxLength",
	"min",
	"max",
	"pattern",
	"email",
	"url",
	"integer",
	"oneOf",
	"matches",
	"unique",
	"minItems",
	"maxItems",
	"count",
	"assert",
	"fn"
];
/** Narrow a validator to the built-in rule(s) named, so the runtime reads `value`/`ref`/`by` without casts. */
function isRule(v, ...names) {
	return names.includes(v.rule);
}
/** What happens to a field's stored value when it becomes inactive. Default `clear`. */
const WHEN_HIDDEN = [
	"clear",
	"keep",
	"keep-and-send"
];
/**
* N6 — what a DISABLED field (`disabledIf`) does to the payload. Closed set:
* - `omit` — left out of the payload, and not validated (HTML semantics; the default)
* - `send` — still sent with its current value (an app whose backend expects the key, e.g. a "Not sure" row's empty ID); still not validated
*/
const WHEN_DISABLED = ["omit", "send"];
/** What happens to a value that is no longer among its field's options. */
const ON_STALE = [
	"clear",
	"keep",
	"first"
];
/** Every model node kind (the `kind` discriminant of {@link Node}); the canonical list for exhaustive switches and JSON validation. */
const NODE_KINDS = [
	"field",
	"group",
	"array",
	"variant",
	"scope",
	"step",
	"display",
	"section",
	"use",
	"composite"
];
/**
* Field types that hold a secret: the user's login password and any other secret (an API token, a key). A field of one of
* these types is sensitive unless its node says how (`sensitive: "pii"` …): redacted by `serialize({ redact: true })`, left
* out of drafts and other tabs, masked in a wizard's review.
*/
const SECRET_FIELD_TYPES = ["password", "secret"];
/** Where a field's help shows: a button beside the label that opens a panel, or inline under the field. */
const HELP_DISPLAYS = ["popover", "inline"];
/** Per-row controls a repeater renders; the canonical list is {@link ROW_ACTIONS}. */
const ROW_ACTIONS = [
	"move",
	"remove",
	"duplicate",
	"insertBelow"
];
/**
* The argument a composite's `write` steps read the new control value from:
* `{ arg: "value" }` (the same `arg` operator a named action reads its args with).
*/
const COMPOSITE_VALUE_ARG = "value";
/** Current `FormDefJSON` version. Bumped only on a breaking shape change. */
const FORM_DEF_VERSION = 1;
/**
* Every model failure. Thrown at definition/compile time for structural errors
* (cycles, unknown names), reported through the event bus + console for runtime
* ones (effect loop). `chain` names the paths involved, in order.
*/
var FormModelError = class extends Error {
	kind;
	chain;
	constructor(kind, detail, chain = []) {
		super(`form-model: ${kind}: ${detail}${chain.length ? ` (${chain.join(" → ")})` : ""}`);
		this.name = "FormModelError";
		this.kind = kind;
		this.chain = chain;
	}
};
//#endregion
export { BUILTIN_RULES, COMPOSITE_VALUE_ARG, FORM_DEF_VERSION, FormModelError, HELP_DISPLAYS, NODE_KINDS, ON_STALE, ROW_ACTIONS, SECRET_FIELD_TYPES, WHEN_DISABLED, WHEN_HIDDEN, isRule };
