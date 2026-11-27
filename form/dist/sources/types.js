import "../core/model/types.js";
//#region src/sources/types.ts
/** Why a schema construct could not become a model node or rule. Canonical list. */
const UNSUPPORTED_KINDS = [
	"pipe",
	"refinement",
	"exclusive-bound",
	"union",
	"if",
	"type",
	"ref"
];
/** Widget type of the placeholder node for an unmappable field: AutoForm renders unknown types as a visible alert. */
const UNSUPPORTED_WIDGET = "unsupported";
/** Enums with at most this many options render as a radio group; more as a select. */
const RADIO_MAX_OPTIONS = 3;
/** The node name of `key` in this context. */
function nameFor(key, ctx) {
	return ctx.root ? key : `.${key}`;
}
/** The data path pattern of `key` in this context (for overrides and reports). */
function pathFor(key, ctx) {
	return ctx.path === "" ? key : `${ctx.path}.${key}`;
}
/** The context of a container's children (a group's properties, an array's row template). */
function childContext(ctx, path) {
	return {
		...ctx,
		path,
		root: false
	};
}
/** Options from enum values: the label is the value as text (override labels with `overrides`/uiSchema). */
function optionsOf(values) {
	return values.map((value) => ({
		value,
		label: String(value)
	}));
}
/** The widget of an enum: radio up to {@link RADIO_MAX_OPTIONS} options, select above. */
function enumWidget(count) {
	return count <= 3 ? "radio" : "select";
}
/** Narrow an unknown to JSON (defaults and enum values must be serializable to live in the model). */
function toJson(x) {
	if (x === null || typeof x === "string" || typeof x === "boolean") return x;
	if (typeof x === "number") return Number.isFinite(x) ? x : void 0;
	if (Array.isArray(x)) {
		const out = [];
		for (const item of x) {
			const j = toJson(item);
			if (j === void 0) return void 0;
			out.push(j);
		}
		return out;
	}
	if (typeof x === "object") {
		const out = {};
		for (const [k, v] of Object.entries(x)) {
			const j = toJson(v);
			if (j === void 0) return void 0;
			out[k] = j;
		}
		return out;
	}
}
/** A field node with only the properties that carry information, then the path's override applied. */
function makeField(key, ctx, spec) {
	const node = {
		kind: "field",
		name: nameFor(key, ctx),
		type: spec.type
	};
	if (spec.label !== void 0) node.label = spec.label;
	if (spec.description !== void 0) node.description = spec.description;
	if (spec.placeholder !== void 0) node.placeholder = spec.placeholder;
	if (spec.default !== void 0) node.default = spec.default;
	if (spec.required !== void 0) node.required = spec.required;
	if (spec.rules && spec.rules.length > 0) node.rules = spec.rules;
	if (spec.options) node.options = spec.options;
	if (spec.readOnly) node.readOnlyIf = true;
	const o = ctx.overrides[pathFor(key, ctx)];
	if (!o) return node;
	if (o.type !== void 0) node.type = o.type;
	if (o.label !== void 0) node.label = o.label;
	if (o.description !== void 0) node.description = o.description;
	if (o.placeholder !== void 0) node.placeholder = o.placeholder;
	if (o.props !== void 0) node.props = {
		...node.props,
		...o.props
	};
	if (o.layout !== void 0) node.layout = o.layout;
	if (o.default !== void 0) node.default = o.default;
	return node;
}
/** An array node (a list of objects); `children` is the relative row template. */
function makeArray(key, ctx, children, bounds) {
	const node = {
		kind: "array",
		name: nameFor(key, ctx),
		children
	};
	if (bounds.label !== void 0) node.label = bounds.label;
	if (bounds.min !== void 0) node.min = bounds.min;
	if (bounds.max !== void 0) node.max = bounds.max;
	const o = ctx.overrides[pathFor(key, ctx)];
	if (o?.label !== void 0) node.label = o.label;
	if (o?.props !== void 0) node.props = {
		...node.props,
		...o.props
	};
	return node;
}
/** Wrap top-level nodes into a definition. */
function makeDef(fields, templates) {
	const def = {
		version: 1,
		fields
	};
	if (Object.keys(templates).length > 0) def.templates = templates;
	return def;
}
//#endregion
export { RADIO_MAX_OPTIONS, UNSUPPORTED_KINDS, UNSUPPORTED_WIDGET, childContext, enumWidget, makeArray, makeDef, makeField, nameFor, optionsOf, pathFor, toJson };
