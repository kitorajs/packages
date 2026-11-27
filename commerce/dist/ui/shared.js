"use client";
import { useMoneyFormat } from "../react/context.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { SegmentedControl, SegmentedControlItem } from "@kitora/ui/segmented-control";
import { cn } from "@kitora/ui/utils";
//#region src/ui/shared.tsx
/** Formatted money, tabular. `negative` prefixes a minus (discounts). */
function MoneyText({ value, negative, className }) {
	const format = useMoneyFormat();
	return /* @__PURE__ */ jsx("span", {
		className: cn("tabular-nums", className),
		children: negative && value.amount > 0 ? `−${format(value)}` : format(value)
	});
}
/** The kit's sizes on ui's: commerce's `sm` is a 28px segment (ui's `default`), its `xs` 24px (ui's `sm`). */
const SEGMENT_SIZE = {
	sm: "default",
	xs: "sm"
};
const ROOT_CLASSES = "inline-flex items-center gap-0.5 rounded-lg border bg-muted/60 p-0.5";
const ITEM_CLASSES = "inline-flex min-w-0 items-center gap-1.5 rounded-md! border-0 bg-transparent px-2.5 font-medium text-muted-foreground transition-colors outline-none hover:bg-transparent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-transparent";
/**
* A compact segmented radiogroup: `@kitora/ui`'s SegmentedControl with radio semantics (the group is
* `role="radiogroup"`, each item `role="radio"` with `aria-checked`, never `aria-pressed`). The primitive RadioGroup
* moves focus with the arrow keys (looping), Home and End, and selection follows focus; a second click on the
* checked option keeps it.
*/
function Segmented({ options, value, onChange, label, className, size = "sm" }) {
	const index = options.findIndex((o) => o.value === value);
	return /* @__PURE__ */ jsx(SegmentedControl, {
		semantics: "radio",
		"aria-label": label,
		size: SEGMENT_SIZE[size],
		value: index >= 0 ? String(index) : "",
		onValueChange: (next) => {
			const option = options[Number(next)];
			if (option && option.value !== value) onChange(option.value);
		},
		className: cn(ROOT_CLASSES, className),
		children: options.map((o, i) => /* @__PURE__ */ jsxs(SegmentedControlItem, {
			value: String(i),
			className: cn(ITEM_CLASSES, i === index && "bg-background! text-foreground shadow-sm"),
			children: [o.label, o.hint ? /* @__PURE__ */ jsx("span", {
				className: "rounded bg-emerald-500/12 px-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400",
				children: o.hint
			}) : null]
		}, String(o.value)))
	});
}
/** A label + control row used by every small form in the kit. */
function FieldRow({ label, htmlFor, error, children, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex min-w-0 flex-col gap-1", className),
		children: [
			/* @__PURE__ */ jsx("label", {
				htmlFor,
				className: "text-[12px] font-medium text-foreground/80",
				children: label
			}),
			children,
			error ? /* @__PURE__ */ jsx("p", {
				id: `${htmlFor}-error`,
				className: "text-[12px] text-destructive",
				children: error
			}) : null
		]
	});
}
/** The compact input class every kit form uses (h-7, 13px). */
const INPUT_CLASS = "h-7 rounded-md px-2 text-[13px] md:text-[13px]";
//#endregion
export { FieldRow, INPUT_CLASS, MoneyText, Segmented };
