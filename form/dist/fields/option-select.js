"use client";
import { jsx } from "react/jsx-runtime";
import { Select } from "@kitora/collections/ui";
//#region src/fields/option-select.tsx
/** The collections items for a `SelectOption` list. */
function optionSelectItems(options) {
	return options.map((o) => ({
		id: o.value,
		label: typeof o.label === "string" ? o.label : o.value,
		node: o.label
	}));
}
/** `Select` over `SelectOption`s; see the file header. */
function OptionSelect({ options, value, onChange, ...rest }) {
	return /* @__PURE__ */ jsx(Select, {
		...rest,
		items: optionSelectItems(options),
		value: value || null,
		onChange: (v) => v === null ? void 0 : onChange(v),
		renderItem: (item) => /* @__PURE__ */ jsx("span", {
			className: "min-w-0 flex-1 truncate",
			children: item.node
		}),
		renderValue: (item) => /* @__PURE__ */ jsx("span", {
			className: "truncate",
			children: item.node
		})
	});
}
//#endregion
export { OptionSelect, optionSelectItems };
