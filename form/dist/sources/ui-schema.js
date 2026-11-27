import { toJson } from "./types.js";
//#region src/sources/ui-schema.ts
/** Our `ui:` keys. Canonical list. */
const UI_KEYS = [
	"ui:widget",
	"ui:order",
	"ui:label",
	"ui:description",
	"ui:placeholder",
	"ui:options",
	"ui:layout",
	"ui:disabled",
	"ui:readonly",
	"ui:hidden"
];
/** RJSF `ui:` keys → ours (documented mapping; same-named keys need no entry). */
const RJSF_UI_KEYS = {
	"ui:title": "ui:label",
	"ui:help": "ui:description"
};
/** RJSF widget names → our widget registry types. `hidden` becomes `ui:hidden`. */
const RJSF_WIDGETS = {
	updown: "number",
	range: "slider",
	uri: "url",
	"alt-date": "date",
	checkboxes: "tags"
};
/** The RJSF widget that means "not shown, still sent". */
const RJSF_HIDDEN_WIDGET = "hidden";
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
const isUiKey = (k) => UI_KEYS.includes(k);
/** Read the `ui:` keys of one level (RJSF spellings mapped). */
function uiSettings(ui) {
	const out = {};
	if (!ui) return out;
	for (const [raw, v] of Object.entries(ui)) switch (RJSF_UI_KEYS[raw] ?? (isUiKey(raw) ? raw : void 0)) {
		case "ui:widget":
			if (typeof v === "string") {
				if (v === RJSF_HIDDEN_WIDGET) out.hidden = true;
				else out.widget = RJSF_WIDGETS[v] ?? v;
			}
			break;
		case "ui:order":
			if (Array.isArray(v)) out.order = v.filter((x) => typeof x === "string");
			break;
		case "ui:label":
			if (typeof v === "string") out.label = v;
			break;
		case "ui:description":
			if (typeof v === "string") out.description = v;
			break;
		case "ui:placeholder":
			if (typeof v === "string") out.placeholder = v;
			break;
		case "ui:options": {
			const j = toJson(v);
			if (j !== null && typeof j === "object" && !Array.isArray(j)) out.options = j;
			break;
		}
		case "ui:layout":
			if (isRecord(v) && v.span !== void 0) out.span = toJson(v.span);
			break;
		case "ui:disabled":
			if (v === true) out.disabled = true;
			break;
		case "ui:readonly":
			if (v === true) out.readOnly = true;
			break;
		case "ui:hidden":
			if (v === true) out.hidden = true;
			break;
		case void 0:
	}
	return out;
}
/** The nested uiSchema of property `key`. */
function uiChild(ui, key) {
	const v = ui?.[key];
	return isRecord(v) ? v : void 0;
}
/** The wildcard in `ui:order`: every key not listed explicitly, in schema order. */
const UI_ORDER_REST = "*";
/** Order `keys` by `ui:order` (unknown names in the order are ignored). */
function orderKeys(keys, order) {
	if (!order) return [...keys];
	const listed = order.filter((k) => k === "*" || keys.includes(k));
	const rest = keys.filter((k) => !listed.includes(k));
	const at = listed.indexOf("*");
	if (at < 0) return [...listed, ...rest];
	return [
		...listed.slice(0, at),
		...rest,
		...listed.slice(at + 1)
	];
}
/** Apply one level's settings to a field node (in place; returns it). */
function applyUi(node, s) {
	if (s.widget !== void 0) node.type = s.widget;
	if (s.label !== void 0) node.label = s.label;
	if (s.description !== void 0) node.description = s.description;
	if (s.placeholder !== void 0) node.placeholder = s.placeholder;
	if (s.options !== void 0) node.props = {
		...node.props,
		...s.options
	};
	if (s.span !== void 0) node.layout = { span: s.span };
	if (s.disabled) node.disabledIf = true;
	if (s.readOnly) node.readOnlyIf = true;
	if (s.hidden) {
		node.visibleIf = false;
		node.whenHidden = "keep-and-send";
	}
	return node;
}
//#endregion
export { RJSF_UI_KEYS, RJSF_WIDGETS, UI_KEYS, UI_ORDER_REST, applyUi, orderKeys, uiChild, uiSettings };
