import "../core/model/types.js";
import { clean, kit } from "../core/model/builders.js";
//#region src/auto/manifest.ts
const { c } = kit();
/** Convert a manifest to a definition plus its ReactNode presentation. Logs a deprecation (AutoForm calls it once per mount). */
function fromManifest(fields) {
	console.warn("[form-auto] <AutoForm fields> is deprecated; pass a definition: <AutoForm def={defineForm<T>()(…)}>");
	const presentation = /* @__PURE__ */ new Map();
	const text = (t) => typeof t === "string" ? t : void 0;
	const convert = (d) => {
		if (d.type === "section") return clean({
			kind: "section",
			title: text(d.title),
			description: text(d.description),
			cols: d.cols,
			children: d.fields.map(convert)
		});
		if (typeof d.label !== "string" && d.label !== void 0) presentation.set(d.name, {
			...presentation.get(d.name),
			label: d.label
		});
		if (typeof d.description !== "string" && d.description !== void 0) presentation.set(d.name, {
			...presentation.get(d.name),
			description: d.description
		});
		if (d.labelAddon !== void 0 || d.labelEnd !== void 0) presentation.set(d.name, {
			...presentation.get(d.name),
			labelAddon: d.labelAddon,
			labelEnd: d.labelEnd
		});
		const field = clean({
			kind: "field",
			name: d.name,
			type: d.type,
			label: text(d.label),
			description: text(d.description),
			help: d.help,
			placeholder: "placeholder" in d ? d.placeholder : void 0,
			required: d.required,
			options: d.type === "select" ? d.options.map((o) => ({
				value: o.value,
				label: text(o.label) ?? o.value
			})) : void 0,
			props: "rows" in d && d.rows !== void 0 ? { rows: d.rows } : void 0,
			layout: d.span === void 0 ? void 0 : { span: d.span }
		});
		return d.when ? {
			kind: "scope",
			visibleIf: c.eq(d.when.path, d.when.is),
			children: [field]
		} : field;
	};
	return {
		def: {
			version: 1,
			fields: fields.map(convert)
		},
		presentation
	};
}
//#endregion
export { fromManifest };
