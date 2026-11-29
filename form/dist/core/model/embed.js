import { FormModelError } from "./types.js";
import { clean } from "./builders.js";
//#region src/core/model/embed.ts
/** Whether a node name is a plain (root-absolute) path rather than a relative (`.x`) or rooted (`/x`) one. */
function isPlain(name) {
	return name !== "" && !name.startsWith(".") && !name.startsWith("/");
}
/** One node of the definition's top level, read inside the group: plain names relative, through the containers that open no path scope. */
function rebase(n) {
	switch (n.kind) {
		case "field":
		case "group":
		case "array":
		case "display": return isPlain(n.name) ? {
			...n,
			name: `.${n.name}`
		} : n;
		case "scope":
		case "section": return {
			...n,
			children: n.children.map(rebase)
		};
		case "variant": return clean({
			...n,
			cases: n.cases.map((c) => ({
				...c,
				children: c.children.map(rebase)
			})),
			default: n.default?.map(rebase)
		});
		case "step": throw new FormModelError("invalid definition", `an embedded definition holds fields, not steps: embed the children of step "${n.id}"`);
		case "use": throw new FormModelError("invalid definition", `an embedded definition cannot use templates ("${n.template}"); inline the template's fields`);
		default: return n;
	}
}
/**
* A run-time definition's fields as one `group` node at `path` (relative, `.values`, or absolute, `values`), to put in
* another form's model: `<AutoFields>` registers it on the enclosing form's store, a server puts it in its own
* definition. Throws a `FormModelError` for a definition with steps or templates.
*/
function embedDef(def, path, opts = {}) {
	if (def.templates && Object.keys(def.templates).length > 0) throw new FormModelError("invalid definition", "an embedded definition cannot carry templates; inline their fields");
	return clean({
		kind: "group",
		name: path,
		label: opts.label,
		children: def.fields.map(rebase)
	});
}
//#endregion
export { embedDef };
