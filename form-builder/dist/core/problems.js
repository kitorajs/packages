import { isContainer } from "./types.js";
import { parseCondition } from "./conditions.js";
import { allFields } from "./tree.js";
import { OPTION_TYPES } from "./catalog.js";
//#region src/core/problems.ts
/** A field name the engine reads as a plain path: letters, digits and `_`, dot-separated, not starting with a digit. */
const NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/;
/** Whether `name` is a plain path the engine can read: letters, digits and `_`, dot-separated, not starting with a digit. */
function isValidName(name) {
	return NAME_PATTERN.test(name);
}
/** Every problem in `doc`: duplicate or invalid names, conditions on missing fields, choice fields with no options, empty steps and sections. */
function findProblems(doc) {
	const out = [];
	const fields = allFields(doc);
	const names = /* @__PURE__ */ new Map();
	for (const f of fields) names.set(f.node.name, (names.get(f.node.name) ?? 0) + 1);
	for (const f of fields) {
		const { name, type, options, visibleIf, required } = f.node;
		if (!isValidName(name)) out.push({
			itemId: f.id,
			message: `"${name}" is not a valid name (letters, digits and _; no spaces)`
		});
		else if ((names.get(name) ?? 0) > 1) out.push({
			itemId: f.id,
			message: `Another field is also named "${name}"`
		});
		if (OPTION_TYPES.has(type) && (!Array.isArray(options) || options.length === 0)) out.push({
			itemId: f.id,
			message: "Add at least one option"
		});
		for (const [what, cond] of [["Shown when", visibleIf], ["Required when", typeof required === "boolean" ? void 0 : required]]) {
			const c = parseCondition(cond);
			if (c && !names.has(c.field)) out.push({
				itemId: f.id,
				message: `${what} reads "${c.field}", which no field is named`
			});
			if (c && c.field === name) out.push({
				itemId: f.id,
				message: `${what} reads the field itself`
			});
		}
	}
	const walk = (items) => {
		for (const i of items) {
			if (!isContainer(i)) continue;
			if (i.children.length === 0) out.push({
				itemId: i.id,
				message: i.kind === "step" ? "This step is empty" : "This section is empty"
			});
			const c = parseCondition(i.node.visibleIf);
			if (c && !names.has(c.field)) out.push({
				itemId: i.id,
				message: `Shown when reads "${c.field}", which no field is named`
			});
			walk(i.children);
		}
	};
	walk(doc.items);
	return out;
}
//#endregion
export { findProblems, isValidName };
