"use client";
import { AriaCombobox } from "./aria-combobox.js";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/combobox/root.tsx
/** Groups all parts of the combobox. Doesn't render its own HTML element (a hidden input beside its children submits the value). */
function ComboboxRoot(props) {
	const { multiple = false, defaultValue, value, onValueChange, autoComplete, ...other } = props;
	const mode = multiple ? "multiple" : "single";
	return /* @__PURE__ */ jsx(AriaCombobox, {
		...other,
		selectionMode: mode,
		selectedValue: value,
		defaultSelectedValue: defaultValue,
		onSelectedValueChange: onValueChange,
		formAutoComplete: autoComplete
	});
}
if (process.env.NODE_ENV !== "production") ComboboxRoot.displayName = "ComboboxRoot";
//#endregion
export { ComboboxRoot };
