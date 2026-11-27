"use client";
import { Input } from "@kitora/ui/input";
import { jsx } from "react/jsx-runtime";
//#region src/filters/controls/text-control.tsx
/** A text input for a filter value; Enter commits. */
function TextControl({ value, onChange, onCommit, autoFocus }) {
	return /* @__PURE__ */ jsx(Input, {
		autoFocus,
		value: value ?? "",
		onChange: (e) => onChange(e.target.value),
		onKeyDown: (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				onCommit?.();
			}
		},
		placeholder: "Value…",
		className: "h-7 text-xs"
	});
}
//#endregion
export { TextControl };
