import { FORM_DEF_VERSION } from "@kitora/form/core";
import { memo } from "react";
import { AutoFormProvider, AutoQuestion } from "@kitora/form/auto";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/field-preview.tsx
/** The node as a stand-alone field: no conditions (the card is always shown), required as a plain flag. */
function standalone(node) {
	const { visibleIf: _v, disabledIf: _d, readOnlyIf: _r, required, ...rest } = node;
	return {
		...rest,
		required: required === void 0 ? void 0 : required !== false
	};
}
const NO_VALUES = {};
function FieldPreviewImpl({ node, widgets }) {
	const one = standalone(node);
	const def = {
		version: FORM_DEF_VERSION,
		fields: [one]
	};
	if (!widgets.get(node.type)) return /* @__PURE__ */ jsxs("div", {
		className: "rounded border border-dashed px-2 py-1.5 text-[12px] text-muted-foreground",
		children: [
			"No widget registered for “",
			node.type,
			"”"
		]
	});
	return /* @__PURE__ */ jsx("div", {
		inert: true,
		className: "pointer-events-none select-none [&_label]:text-[13px]",
		children: /* @__PURE__ */ jsx(AutoFormProvider, {
			def,
			defaultValues: NO_VALUES,
			widgets,
			children: /* @__PURE__ */ jsx(AutoQuestion, { node: one })
		}, JSON.stringify(one))
	});
}
/** The real, inert widget for one field, as drawn on its canvas card; the default `fieldPreview` slot. */
const FieldPreview = /* @__PURE__ */ memo(FieldPreviewImpl);
//#endregion
export { FieldPreview };
