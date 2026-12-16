"use client";
import { jsx } from "react/jsx-runtime";
import { Select } from "@kitora/collections/ui";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/fields/option-select.tsx
/** The collections items for a `SelectOption` list. */
function optionSelectItems(options) {
	return options.map((o) => ({
		id: o.value,
		label: typeof o.label === "string" ? o.label : o.value,
		node: o.label
	}));
}
/**
* From this many options a choice field's list is a virtual window (only the rows in view are mounted; the keys still
* reach every option): the select, the combobox and the multi-select. Mounting every row of a few hundred options
* (countries, time zones, currencies) made each open take a third of a second in development.
*/
const VIRTUAL_OPTIONS_FROM = 100;
/** `Select` over `SelectOption`s; see the file header. */
function OptionSelect({ options, value, onChange, ...rest }) {
	return /* @__PURE__ */ jsx(Select, {
		virtualized: options.length >= 100 || void 0,
		...rest,
		items: optionSelectItems(options),
		value: value || null,
		onChange: (v) => v === null ? void 0 : onChange(v),
		renderItem: (item) => /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "flex-1",
			children: item.node
		}),
		renderValue: (item) => /* @__PURE__ */ jsx(TruncatedText, { children: item.node })
	});
}
//#endregion
export { OptionSelect, VIRTUAL_OPTIONS_FROM, optionSelectItems };
