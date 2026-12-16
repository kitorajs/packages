"use client";
import { useListNavigation } from "../../keyboard/use-list-navigation.js";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { Check, Loader2, Search } from "lucide-react";
//#region src/filters/controls/relation-control.tsx
/**
* Server-side combobox shared between single + multi relation pickers.
* 300ms debounced query → loadOptions(query). Caches per query string.
* Single mode commits on click; multi commits via Apply.
*/
function RelationControlBase({ value, onChange, onCommit, loadOptions, mode, searchPlaceholder = "Search…", onLabelsChange }) {
	const [query, setQuery] = React.useState("");
	const [debounced, setDebounced] = React.useState("");
	const [options, setOptions] = React.useState([]);
	const [loading, setLoading] = React.useState(true);
	const labelsRef = React.useRef({});
	const cacheRef = React.useRef(/* @__PURE__ */ new Map());
	const inflightRef = React.useRef(/* @__PURE__ */ new Map());
	const loadOptionsRef = React.useRef(loadOptions);
	loadOptionsRef.current = loadOptions;
	React.useEffect(() => {
		const t = setTimeout(() => setDebounced(query), 300);
		return () => clearTimeout(t);
	}, [query]);
	React.useEffect(() => {
		let cancelled = false;
		const cached = cacheRef.current.get(debounced);
		if (cached) {
			setOptions(cached);
			setLoading(false);
			return;
		}
		setLoading(true);
		let promise = inflightRef.current.get(debounced);
		if (!promise) {
			promise = loadOptionsRef.current(debounced);
			inflightRef.current.set(debounced, promise);
			promise.finally(() => inflightRef.current.delete(debounced));
		}
		promise.then((opts) => {
			cacheRef.current.set(debounced, opts);
			if (cancelled) return;
			setOptions(opts);
		}).catch(() => {
			if (cancelled) return;
			setOptions([]);
		}).finally(() => {
			if (cancelled) return;
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [debounced]);
	const isSelected = (optValue) => {
		if (mode === "single") return value === optValue;
		return (value ?? []).includes(optValue);
	};
	const handlePick = (opt) => {
		labelsRef.current[opt.value] = opt.label;
		onLabelsChange?.({ ...labelsRef.current });
		if (mode === "single") {
			onChange(opt.value);
			onCommit?.(opt.value);
			return;
		}
		const arr = value ?? [];
		onChange(arr.includes(opt.value) ? arr.filter((v) => v !== opt.value) : [...arr, opt.value]);
	};
	const selectedCount = mode === "multi" ? (value ?? []).length : 0;
	const nav = useListNavigation({
		count: options.length,
		onSelect: (i) => {
			if (mode === "single") {
				const opt = options[i];
				if (opt) handlePick(opt);
			} else onCommit?.();
		},
		resetKey: debounced
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "border-b px-2 py-1.5",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Search, { className: "size-3.5 text-muted-foreground" }),
						/* @__PURE__ */ jsx(Input, {
							autoFocus: true,
							value: query,
							onChange: (e) => setQuery(e.target.value),
							placeholder: searchPlaceholder,
							className: "h-7 border-0 px-0 shadow-none focus-visible:ring-0",
							onKeyDown: nav.onKeyDown
						}),
						loading && /* @__PURE__ */ jsx(Loader2, { className: "size-3.5 animate-spin text-muted-foreground" })
					]
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "max-h-64 overflow-y-auto p-1",
				children: !loading && options.length === 0 ? /* @__PURE__ */ jsx("div", {
					className: "px-2 py-3 text-center text-sm text-muted-foreground",
					children: debounced ? "No matches" : "Type to search…"
				}) : options.map((opt, i) => {
					const Icon = opt.icon;
					const isSel = isSelected(opt.value);
					const isActive = nav.activeIndex === i;
					return /* @__PURE__ */ jsxs("button", {
						ref: nav.getItemRef(i),
						type: "button",
						onClick: () => handlePick(opt),
						onMouseMove: () => nav.setActiveIndex(i),
						className: cn("flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-start text-sm hover:bg-accent", isActive && "bg-accent"),
						children: [
							mode === "multi" ? /* @__PURE__ */ jsx("span", {
								className: cn("flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-input", isSel && "border-primary bg-primary"),
								children: isSel && /* @__PURE__ */ jsx(Check, { className: "size-3 text-primary-foreground" })
							}) : null,
							Icon && /* @__PURE__ */ jsx(Icon, { className: "size-4" }),
							/* @__PURE__ */ jsx(TruncatedText, {
								measure: "rest",
								className: "flex-1",
								children: opt.label
							}),
							mode === "single" && isSel && /* @__PURE__ */ jsx(Check, { className: "size-3.5" })
						]
					}, opt.value);
				})
			}),
			mode === "multi" && selectedCount > 0 && /* @__PURE__ */ jsx("div", {
				className: "border-t px-2 py-1.5",
				children: /* @__PURE__ */ jsxs("span", {
					className: "text-xs text-muted-foreground",
					children: [selectedCount, " selected"]
				})
			})
		]
	});
}
/** Picks one related record from options loaded as the user types. */
function RelationControl({ value, onChange, onCommit, loadOptions, searchPlaceholder, onLabelsChange }) {
	return /* @__PURE__ */ jsx(RelationControlBase, {
		mode: "single",
		value,
		onChange,
		onCommit,
		loadOptions,
		searchPlaceholder,
		onLabelsChange,
		operator: "eq"
	});
}
/** Picks several related records from options loaded as the user types. */
function RelationMultiControl({ value, onChange, onCommit, loadOptions, searchPlaceholder, onLabelsChange }) {
	return /* @__PURE__ */ jsx(RelationControlBase, {
		mode: "multi",
		value,
		onChange,
		onCommit,
		loadOptions,
		onLabelsChange,
		searchPlaceholder,
		operator: "in"
	});
}
//#endregion
export { RelationControl, RelationMultiControl };
