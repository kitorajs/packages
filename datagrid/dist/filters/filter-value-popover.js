"use client";
import { ControlSwitch, needsApplyButton } from "./control-switch.js";
import { operatorArity, operatorLabel, operatorsForField } from "./operators.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
//#region src/filters/filter-value-popover.tsx
/**
* Standalone operator + value editor popover. Used to edit an existing
* filter pill (the pill is the trigger).
*/
function FilterValuePopover({ field, initialOperator, initialValue, controlled = false, open: openProp, defaultOpen = false, onOpenChange, trigger, onApply, onCancel }) {
	const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
	const open = controlled ? openProp ?? false : internalOpen;
	const setOpen = (o) => {
		if (controlled) onOpenChange?.(o);
		else {
			setInternalOpen(o);
			if (!o) onCancel?.();
		}
	};
	const [operator, setOperatorRaw] = React.useState(initialOperator);
	const [value, setValue] = React.useState(initialValue);
	const [labels, setLabels] = React.useState({});
	/** A value-less operator (is empty / is not empty) drops the value it no longer reads. */
	const setOperator = (next) => {
		setOperatorRaw(next);
		if (operatorArity[next] === 0) setValue(void 0);
	};
	const operators = operatorsForField(field.type, field.operators);
	const showOperatorPicker = operators.length > 1;
	const arity = operatorArity[operator];
	const commit = (overrideValue) => {
		const v = overrideValue !== void 0 ? overrideValue : value;
		if (arity === 0 || isValidValue(arity, v)) {
			onApply({
				operator,
				value: v,
				...Object.keys(labels).length > 0 ? { labels } : {}
			});
			setOpen(false);
		}
	};
	const widthClass = field.type === "date" || field.type === "date-range" ? "w-auto" : "w-72";
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		children: [trigger && /* @__PURE__ */ jsx(PopoverTrigger, {
			asChild: true,
			children: trigger
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			align: "start",
			"aria-label": `Filter ${field.label}`,
			className: cn("p-0 shadow-lg", widthClass),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between gap-2 border-b px-3 py-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex min-w-0 items-center gap-2 overflow-hidden",
						children: [field.icon && /* @__PURE__ */ jsx(field.icon, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ jsx(TruncatedText, {
							className: "text-sm font-medium",
							children: field.label
						})]
					}), showOperatorPicker ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
						asChild: true,
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							size: "sm",
							className: "h-6 px-2 text-xs text-muted-foreground",
							children: operatorLabel[operator]
						})
					}), /* @__PURE__ */ jsx(DropdownMenuContent, {
						align: "end",
						children: /* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [
							/* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Operator" }),
							/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
							operators.map((op) => /* @__PURE__ */ jsx(DropdownMenuItem, {
								onClick: () => setOperator(op),
								children: operatorLabel[op]
							}, op))
						] })
					})] }) : /* @__PURE__ */ jsx("span", {
						className: "text-xs text-muted-foreground",
						children: operatorLabel[operator]
					})]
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
					className: "flex justify-end border-t p-2",
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						onClick: () => commit(),
						className: "h-7",
						children: "Apply"
					})
				})
			]
		})]
	});
}
function isValidValue(arity, value) {
	if (arity === 0) return true;
	if (value === void 0 || value === null || value === "") return false;
	if (Array.isArray(value) && value.length === 0) return false;
	return true;
}
//#endregion
export { FilterValuePopover };
