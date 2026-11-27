"use client";
import { cn } from "./utils.js";
import { Separator as Separator$1, useId } from "@kitora/primitives/react";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/separator.tsx
/** The rule as a border in the line style (`dashed`, `dotted`): the fill is cleared and a 1px border draws it. */
const LINE_STYLE_CLASS = {
	dashed: "bg-transparent border-dashed data-horizontal:h-0 data-horizontal:border-t data-vertical:w-0 data-vertical:border-s",
	dotted: "bg-transparent border-dotted data-horizontal:h-0 data-horizontal:border-t data-vertical:w-0 data-vertical:border-s"
};
/** One rule of a labelled separator, in the same line style. */
const LABEL_RULE_CLASS = {
	solid: "h-px bg-border",
	dashed: "border-t border-dashed border-border",
	dotted: "border-t border-dotted border-border"
};
/** A rule between groups: `Separator` from @kitora/primitives as a 1px line, optionally dashed or dotted, or with a `label` in it ("or"). */
function Separator({ className, orientation = "horizontal", variant = "solid", label, labelPosition = "center", children, ...props }) {
	const content = label ?? children;
	if (content != null && content !== false) return /* @__PURE__ */ jsx(LabelledSeparator, {
		className,
		variant,
		labelPosition,
		labelContent: content,
		...props
	});
	return /* @__PURE__ */ jsx(Separator$1, {
		"data-slot": "separator",
		orientation,
		...variant !== "solid" ? { "data-variant": variant } : null,
		className: cn("shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch", variant !== "solid" && LINE_STYLE_CLASS[variant], className),
		...props
	});
}
const LABELLED_CLASS = "flex w-full shrink-0 items-center gap-3 text-xs text-muted-foreground";
/** A horizontal separator with text: two rules (or one, at an edge position) around a label that names it. */
function LabelledSeparator({ className, variant, labelPosition, labelContent, id: idProp, ...props }) {
	const labelId = `${useId(idProp)}-label`;
	const rule = /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		"data-slot": "separator-rule",
		className: cn("min-w-4 flex-1", LABEL_RULE_CLASS[variant])
	});
	return /* @__PURE__ */ jsxs(Separator$1, {
		"data-slot": "separator",
		"data-label-position": labelPosition,
		...variant !== "solid" ? { "data-variant": variant } : null,
		orientation: "horizontal",
		"aria-labelledby": labelId,
		id: idProp,
		className: typeof className === "function" ? (state) => cn(LABELLED_CLASS, className(state)) : cn(LABELLED_CLASS, className),
		...props,
		children: [
			labelPosition === "start" ? null : rule,
			/* @__PURE__ */ jsx("span", {
				id: labelId,
				"data-slot": "separator-label",
				className: "shrink-0",
				children: labelContent
			}),
			labelPosition === "end" ? null : rule
		]
	});
}
//#endregion
export { Separator };
