"use client";
import { DataGridKeyHint } from "../keyboard/key-hint.js";
import { DATAGRID_COMMANDS } from "../keyboard/commands.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { SearchInput } from "@kitora/ui/search-input";
//#region src/filters/search-input.tsx
/**
* Debounced full-text search input. Local on-screen value stays snappy
* while the upstream `onChange` is deferred — no refetch per keystroke.
*
* Drawn by `@kitora/ui`'s `SearchInput` (icon, clear button, focus ring);
* the grid adds the debounce and its live key hint, which follows the user's
* remap through the keyboard kit, so it sits over the field rather than in
* SearchInput's static `shortcut` slot. Emptying the field (the clear button
* or deleting the text) reaches `onChange` at once, like before: no debounce
* on a reset.
*/
function FilterSearchInput({ value, onChange, placeholder = "Search…", debounce = 300, className, inputRef }) {
	const [local, setLocal] = React.useState(value);
	React.useEffect(() => {
		setLocal(value);
	}, [value]);
	React.useEffect(() => {
		if (local === value || debounce <= 0) return;
		const t = setTimeout(() => React.startTransition(() => onChange(local)), debounce);
		return () => clearTimeout(t);
	}, [
		local,
		value,
		debounce,
		onChange
	]);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("relative w-56 max-w-full", className),
		children: [/* @__PURE__ */ jsx(SearchInput, {
			ref: inputRef,
			value: local,
			onValueChange: (next) => {
				setLocal(next);
				if (next === "" || debounce <= 0) React.startTransition(() => onChange(next));
			},
			placeholder,
			containerClassName: "h-7 w-full text-xs",
			className: cn("min-w-0 py-1", local ? void 0 : "pe-8")
		}), local ? null : /* @__PURE__ */ jsx("span", {
			className: "pointer-events-none absolute end-1.5 top-1/2 -translate-y-1/2",
			children: /* @__PURE__ */ jsx(DataGridKeyHint, {
				command: DATAGRID_COMMANDS.focusSearch,
				fallback: "/"
			})
		})]
	});
}
//#endregion
export { FilterSearchInput };
