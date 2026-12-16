"use client";
import { cn } from "./utils.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { Input, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { LoaderCircleIcon, Search, X } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/search-input.tsx
/** The default accessible names; pass `labels` to translate them. */
const SEARCH_INPUT_LABELS = { 
/** The clear button's name. */
clear: "Clear search" };
/**
* A search field: icon, input, clear button and an optional shortcut hint. The input is the primitives' `Input`
* (`Field.Control`), so inside a `Field` the label names it and the description, error and validity are wired as for
* `Input`. The box keeps its own look (card fill, 13px text, 2px ring) rather than the `input` slot's, so every place
* that uses it today renders the same pixels.
*
* Keys (as React Aria's SearchField): Escape clears a non-empty field and stops there (so a surrounding dialog or popover
* stays open); on an empty field it does nothing and lets the key through, focus stays where it is. Enter calls
* `onSearch(value)`. The text is controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`); the native
* `onChange` still runs.
*/
function SearchInput(inProps) {
	const d = useUIDefaults("searchInput");
	const { value, defaultValue, onValueChange, onChange, onKeyDown, onClear, onSearch, loading = false, placeholder = "Search…", shortcut, showClear = true, labels, className, containerClassName, ref: refProp, ...props } = withDefaults({
		placeholder: d.placeholder,
		showClear: d.showClear,
		labels: d.labels
	}, inProps);
	const [internal, setInternal] = React.useState(defaultValue ?? "");
	const ref = React.useRef(null);
	const mergedRef = useMergedRefs(refProp, ref);
	const v = value ?? internal;
	const setV = (next) => {
		if (value === void 0) setInternal(next);
		onValueChange?.(next);
	};
	const clear = () => {
		setV("");
		onClear?.();
	};
	const text = {
		...SEARCH_INPUT_LABELS,
		...labels
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "search-input",
		"data-loading": loading ? "" : void 0,
		className: cn("group relative flex h-[var(--dk-input-h,calc(var(--spacing)*8))] items-center rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-border bg-card text-[13px] focus-within:border-border-strong focus-within:ring-2 focus-within:ring-ring", containerClassName),
		children: [
			loading ? /* @__PURE__ */ jsx(LoaderCircleIcon, {
				"data-slot": "search-input-spinner",
				"aria-hidden": "true",
				className: "ms-2.5 size-3.5 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
			}) : /* @__PURE__ */ jsx(Search, {
				"aria-hidden": "true",
				className: "ms-2.5 size-3.5 shrink-0 text-muted-foreground"
			}),
			/* @__PURE__ */ jsx(Input, {
				ref: mergedRef,
				type: "search",
				"data-slot": "search-input-control",
				value: v,
				placeholder,
				"aria-busy": loading || void 0,
				onChange: (e) => {
					setV(e.currentTarget.value);
					onChange?.(e);
				},
				onKeyDown: (e) => {
					onKeyDown?.(e);
					if (e.defaultPrevented) return;
					if (e.key === "Escape" && v !== "") {
						e.preventDefault();
						e.stopPropagation();
						clear();
					} else if (e.key === "Enter") onSearch?.(e.currentTarget.value);
				},
				className: cn("flex-1 bg-transparent px-2 py-1.5 text-foreground placeholder:text-muted-foreground/70 focus:outline-none", "[&::-webkit-search-cancel-button]:hidden", className),
				...props
			}),
			showClear && v ? /* @__PURE__ */ jsx(IconName, {
				label: text.clear,
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-slot": "search-input-clear",
					onClick: () => {
						clear();
						ref.current?.focus();
					},
					"aria-label": text.clear,
					className: "me-1 grid size-6 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
					children: /* @__PURE__ */ jsx(X, {
						"aria-hidden": "true",
						className: "size-3"
					})
				})
			}) : shortcut ? /* @__PURE__ */ jsx("kbd", {
				className: "me-1.5 inline-flex h-5 items-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground",
				children: shortcut
			}) : null
		]
	});
}
//#endregion
export { SEARCH_INPUT_LABELS, SearchInput };
