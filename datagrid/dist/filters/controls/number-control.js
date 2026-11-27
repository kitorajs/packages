"use client";
import { Input } from "@kitora/ui/input";
import { jsx } from "react/jsx-runtime";
//#region src/filters/controls/number-control.tsx
/** A number input for a filter value; Enter commits. */
function NumberControl({ value, onChange, onCommit, autoFocus }) {
	return /* @__PURE__ */ jsx(Input, {
		autoFocus,
		type: "number",
		value: value === void 0 || value === null ? "" : String(value),
		onChange: (e) => {
			const v = e.target.value;
			onChange(v === "" ? "" : Number(v));
		},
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
export { NumberControl };
