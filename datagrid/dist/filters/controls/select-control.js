"use client";
import { useListNavigation } from "../../keyboard/use-list-navigation.js";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { Check, Search } from "lucide-react";
//#region src/filters/controls/select-control.tsx
/** A single-choice list for a filter value, with ↑/↓ and Enter; a pick commits at once. */
function SelectControl({ value, onChange, onCommit, options, searchable }) {
	const [query, setQuery] = React.useState("");
	const showSearch = (searchable ?? options.length > 3) && options.length > 0;
	const filtered = React.useMemo(() => {
		if (!query) return options;
		const q = query.toLowerCase();
		return options.filter((o) => o.label.toLowerCase().includes(q));
	}, [options, query]);
	const nav = useListNavigation({
		count: filtered.length,
		onSelect: (i) => {
			const opt = filtered[i];
			if (!opt) return;
			onChange(opt.value);
			onCommit?.(opt.value);
		},
		resetKey: query
	});
	const containerRef = React.useRef(null);
	const [focusListOnOpen] = React.useState(!showSearch);
	React.useEffect(() => {
		if (focusListOnOpen) containerRef.current?.focus({ preventScroll: true });
	}, [focusListOnOpen]);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col",
		children: [showSearch && /* @__PURE__ */ jsx("div", {
			className: "border-b px-2 py-1.5",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(Search, { className: "size-3.5 text-muted-foreground" }), /* @__PURE__ */ jsx(Input, {
					autoFocus: true,
					value: query,
					onChange: (e) => setQuery(e.target.value),
					placeholder: "Search…",
					className: "h-7 border-0 px-0 shadow-none focus-visible:ring-0",
					onKeyDown: nav.onKeyDown
				})]
			})
		}), /* @__PURE__ */ jsx("div", {
			ref: containerRef,
			role: "group",
			className: "max-h-64 overflow-y-auto p-1 outline-none",
			tabIndex: showSearch ? -1 : 0,
			onKeyDown: showSearch ? void 0 : nav.onKeyDown,
			children: filtered.length === 0 ? /* @__PURE__ */ jsx("div", {
				className: "px-2 py-3 text-center text-sm text-muted-foreground",
				children: "No options"
			}) : filtered.map((opt, i) => {
				const Icon = opt.icon;
				const isSelected = value === opt.value;
				const isActive = nav.activeIndex === i;
				return /* @__PURE__ */ jsxs("button", {
					ref: nav.getItemRef(i),
					type: "button",
					onClick: () => {
						onChange(opt.value);
						onCommit?.(opt.value);
					},
					onMouseMove: () => nav.setActiveIndex(i),
					className: cn("flex h-7 w-full items-center gap-1.5 rounded-sm px-2 text-start text-xs hover:bg-accent", isActive && "bg-accent", isSelected && !isActive && "bg-accent/50"),
					children: [
						Icon && /* @__PURE__ */ jsx(Icon, { className: "size-3" }),
						/* @__PURE__ */ jsx(TruncatedText, {
							className: "flex-1",
							side: "inline-end",
							children: opt.label
						}),
						isSelected && /* @__PURE__ */ jsx(Check, { className: "size-2.5" })
					]
				}, opt.value);
			})
		})]
	});
}
//#endregion
export { SelectControl };
