"use client";
import { DataGridKeyHint } from "../keyboard/key-hint.js";
import { DATAGRID_COMMANDS } from "../keyboard/commands.js";
import { useListNavigation } from "../keyboard/use-list-navigation.js";
import { ControlSwitch, defaultValueForType, needsApplyButton } from "./control-switch.js";
import { defaultOperatorForField, operatorArity, operatorLabel, operatorsForField } from "./operators.js";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { ArrowLeft, Plus, Search } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
//#region src/filters/filter-picker.tsx
/**
* Single popover with two stages:
* 1. Field picker (fuzzy-searchable, grouped)
* 2. Inline value editor for the picked field
*/
function FilterPicker({ fields, onAdd, open: openProp, onOpenChange, initialField, onInitialFieldConsumed }) {
	const isControlled = openProp !== void 0;
	const [internalOpen, setInternalOpen] = React.useState(false);
	const open = isControlled ? openProp : internalOpen;
	const [view, setView] = React.useState({ mode: "fields" });
	const [query, setQuery] = React.useState("");
	const handleOpenChange = (o) => {
		if (isControlled) onOpenChange?.(o);
		else setInternalOpen(o);
		if (!o) {
			setView({ mode: "fields" });
			setQuery("");
		}
	};
	const handlePickField = (field) => {
		const operator = defaultOperatorForField(field.type, field.operators);
		setView({
			mode: "value",
			field,
			operator,
			value: defaultValueForType(field.type, operator)
		});
	};
	const consume = React.useRef({
		fields,
		onInitialFieldConsumed
	});
	consume.current = {
		fields,
		onInitialFieldConsumed
	};
	React.useEffect(() => {
		if (!open || !initialField) return;
		const field = consume.current.fields.find((f) => f.id === initialField);
		if (!field) return;
		const operator = defaultOperatorForField(field.type, field.operators);
		setView({
			mode: "value",
			field,
			operator,
			value: defaultValueForType(field.type, operator)
		});
		consume.current.onInitialFieldConsumed?.();
	}, [open, initialField]);
	const handleApply = (field, operator, value, labels) => {
		onAdd({
			id: makeId(),
			fieldId: field.id,
			operator,
			value,
			...labels ? { labels } : {}
		});
		handleOpenChange(false);
	};
	const widthClass = view.mode === "value" && (view.field.type === "date" || view.field.type === "date-range") ? "w-auto" : "w-72";
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: handleOpenChange,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsxs(Button, {
				variant: "outline",
				size: "sm",
				className: "h-7 gap-1.5 border-dashed px-2 text-xs",
				children: [
					/* @__PURE__ */ jsx(Plus, { className: "size-3" }),
					"Filter",
					/* @__PURE__ */ jsx(DataGridKeyHint, {
						command: DATAGRID_COMMANDS.openFilters,
						fallback: "f",
						className: "ms-0.5"
					})
				]
			})
		}), /* @__PURE__ */ jsx(PopoverContent, {
			align: "start",
			"aria-label": "Add filter",
			className: cn("p-0 shadow-lg", widthClass),
			children: view.mode === "fields" ? /* @__PURE__ */ jsx(FieldPicker, {
				fields,
				query,
				onQueryChange: setQuery,
				onPick: handlePickField
			}) : /* @__PURE__ */ jsx(ValueEditor, {
				field: view.field,
				initialOperator: view.operator,
				initialValue: view.value,
				onBack: () => setView({ mode: "fields" }),
				onApply: (operator, value, labels) => handleApply(view.field, operator, value, labels)
			})
		})]
	});
}
function FieldPicker({ fields, query, onQueryChange, onPick }) {
	const { grouped, flat } = React.useMemo(() => {
		const q = query.toLowerCase();
		const matches = q ? fields.filter((f) => f.label.toLowerCase().includes(q)) : fields;
		const groups = /* @__PURE__ */ new Map();
		const flatList = [];
		for (const f of matches) {
			const g = f.group ?? "Filters";
			const arr = groups.get(g) ?? [];
			arr.push(f);
			groups.set(g, arr);
		}
		for (const [, items] of groups) flatList.push(...items);
		return {
			grouped: Array.from(groups.entries()),
			flat: flatList
		};
	}, [fields, query]);
	const nav = useListNavigation({
		count: flat.length,
		onSelect: (i) => {
			const f = flat[i];
			if (f) onPick(f);
		},
		resetKey: query
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		className: "border-b px-2 py-1.5",
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx(Search, { className: "size-3.5 text-muted-foreground" }), /* @__PURE__ */ jsx(Input, {
				autoFocus: true,
				value: query,
				onChange: (e) => onQueryChange(e.target.value),
				placeholder: "Filter by…",
				className: "h-7 border-0 px-0 shadow-none focus-visible:ring-0",
				onKeyDown: nav.onKeyDown
			})]
		})
	}), /* @__PURE__ */ jsx("div", {
		className: "max-h-72 overflow-y-auto p-1",
		children: grouped.length === 0 ? /* @__PURE__ */ jsx("div", {
			className: "px-2 py-3 text-center text-sm text-muted-foreground",
			children: "No fields"
		}) : (() => {
			let flatIndex = -1;
			return grouped.map(([groupName, items]) => /* @__PURE__ */ jsxs("div", {
				className: "mb-2 last:mb-0",
				children: [/* @__PURE__ */ jsx("div", {
					className: "px-2 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground",
					children: groupName
				}), items.map((f) => {
					flatIndex += 1;
					const idx = flatIndex;
					const active = nav.activeIndex === idx;
					return /* @__PURE__ */ jsxs("button", {
						ref: nav.getItemRef(idx),
						type: "button",
						onClick: () => onPick(f),
						onMouseMove: () => nav.setActiveIndex(idx),
						className: cn("flex h-7 w-full items-center gap-1.5 rounded-sm px-2 text-start text-xs hover:bg-accent", active && "bg-accent"),
						children: [f.icon && /* @__PURE__ */ jsx(f.icon, { className: "size-3" }), /* @__PURE__ */ jsx(TruncatedText, {
							side: "inline-end",
							children: f.label
						})]
					}, f.id);
				})]
			}, groupName));
		})()
	})] });
}
function ValueEditor({ field, initialOperator, initialValue, onBack, onApply }) {
	const [operator, setOperatorRaw] = React.useState(initialOperator);
	const [value, setValue] = React.useState(initialValue);
	const [labels, setLabels] = React.useState({});
	const setOperator = (next) => {
		setOperatorRaw(next);
		if ((field.type === "select" || field.type === "relation") && shapeChanges(operator, next)) setValue(defaultValueForType(field.type, next));
	};
	const operators = operatorsForField(field.type, field.operators);
	const showOperatorPicker = operators.length > 1;
	const arity = operatorArity[operator];
	const commit = (overrideValue) => {
		const v = overrideValue !== void 0 ? overrideValue : value;
		if (arity === 0 || isValidValue(arity, v)) onApply(operator, v, Object.keys(labels).length > 0 ? labels : void 0);
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between gap-2 border-b px-2 py-1.5",
			children: [
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "sm",
					className: "h-7 gap-1 px-1.5 text-xs text-muted-foreground",
					onClick: onBack,
					children: /* @__PURE__ */ jsx(ArrowLeft, { className: "size-3.5 rtl:rotate-180" })
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden",
					children: [field.icon && /* @__PURE__ */ jsx(field.icon, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ jsx(TruncatedText, {
						className: "text-sm font-medium",
						children: field.label
					})]
				}),
				showOperatorPicker ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						className: "h-7 px-1.5 text-xs text-muted-foreground",
						children: operatorLabel[operator]
					})
				}), /* @__PURE__ */ jsx(DropdownMenuContent, {
					align: "end",
					className: "min-w-32 p-0.5",
					children: /* @__PURE__ */ jsx(DropdownMenuGroup, { children: operators.map((op) => /* @__PURE__ */ jsx(DropdownMenuItem, {
						onClick: () => setOperator(op),
						className: "h-7 px-2 py-0 text-xs",
						children: operatorLabel[op]
					}, op)) })
				})] }) : /* @__PURE__ */ jsx("span", {
					className: "px-1.5 text-xs text-muted-foreground",
					children: operatorLabel[operator]
				})
			]
		}),
		arity > 0 && /* @__PURE__ */ jsx("div", {
			className: "p-2",
			children: /* @__PURE__ */ jsx(ControlSwitch, {
				field,
				operator,
				value,
				onChange: setValue,
				onCommit: commit,
				onLabelsChange: setLabels
			})
		}),
		(arity === 0 || needsApplyButton(field.type, operator)) && /* @__PURE__ */ jsx("div", {
			className: "flex justify-end border-t p-1.5",
			children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				onClick: () => commit(),
				className: "h-7 px-3 text-xs",
				children: "Apply"
			})
		})
	] });
}
function isValidValue(arity, value) {
	if (arity === 0) return true;
	if (value === void 0 || value === null || value === "") return false;
	if (Array.isArray(value) && value.length === 0) return false;
	return true;
}
function makeId() {
	return Math.random().toString(36).slice(2, 10);
}
function shapeChanges(prev, next) {
	return (prev === "in" || prev === "notIn") !== (next === "in" || next === "notIn");
}
//#endregion
export { FilterPicker };
