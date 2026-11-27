import { getIn, setIn } from "../core/path.js";
import { resolveRef } from "../core/model/expr.js";
import { INTENT_KEY, parseIntent } from "../core/form-state.js";
//#region src/server/intent.ts
/** The `$intent` a post carries (the clicked button's value), if any. A malformed value counts as an intent (so it never submits). */
function formIntent(formData) {
	const v = formData.get(INTENT_KEY);
	return typeof v === "string" ? v : void 0;
}
/** The array node at a concrete array path (rows open their template's scope). */
function arrayNodeAt(def, path) {
	const target = path.split(".");
	let found;
	let expansions = 0;
	const visit = (nodes, scopes) => {
		for (const node of nodes) {
			if (found) return;
			switch (node.kind) {
				case "array": {
					const p = resolveRef(node.name, scopes);
					if (p === path) found = node;
					else if (path.startsWith(`${p}.`)) {
						const idx = target[p.split(".").length];
						if (idx !== void 0 && /^\d+$/.test(idx)) visit(node.children, [...scopes, `${p}.${idx}`]);
					}
					break;
				}
				case "group": {
					const p = resolveRef(node.name, scopes);
					if (path.startsWith(`${p}.`)) visit(node.children, [...scopes, p]);
					break;
				}
				case "variant":
					visit([...node.cases.flatMap((c) => c.children), ...node.default ?? []], scopes);
					break;
				case "scope":
				case "section":
					visit(node.children, scopes);
					break;
				case "step":
					visit(node.children, node.scope === void 0 ? scopes : [...scopes, resolveRef(node.scope, scopes)]);
					break;
				case "use": if (++expansions <= 64) visit(def.templates?.[node.template] ?? [], scopes);
			}
		}
	};
	visit(def.fields, []);
	return found;
}
/** A fresh copy of the array's `newRow` (an empty object when it declares none). */
function newRowOf(node) {
	return node.newRow === void 0 ? {} : structuredClone(node.newRow);
}
/**
* Apply an intent to posted values. Unknown, malformed, out-of-range or
* out-of-bounds (`min`/`max`) intents leave the values unchanged.
*/
function applyIntent(def, values, raw) {
	const intent = parseIntent(raw);
	if (!intent) return values;
	if (intent.action === "append") {
		const node = arrayNodeAt(def, intent.path);
		if (!node) return values;
		const rows = getIn(values, intent.path);
		const list = Array.isArray(rows) ? rows : [];
		if (node.max !== void 0 && list.length >= node.max) return values;
		return setIn(values, intent.path, [...list, newRowOf(node)]);
	}
	const cut = intent.path.lastIndexOf(".");
	const arrayPath = intent.path.slice(0, cut);
	const index = Number(intent.path.slice(cut + 1));
	if (cut <= 0 || !Number.isInteger(index)) return values;
	const node = arrayNodeAt(def, arrayPath);
	const rows = getIn(values, arrayPath);
	if (!node || !Array.isArray(rows) || index < 0 || index >= rows.length) return values;
	if (node.min !== void 0 && rows.length <= node.min) return values;
	return setIn(values, arrayPath, rows.filter((_, i) => i !== index));
}
//#endregion
export { applyIntent, formIntent };
