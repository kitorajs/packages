"use client";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { SegmentedControl, SegmentedControlItem } from "@kitora/ui/segmented-control";
//#region src/ui/segmented.tsx
const ROOT_CLASSES = "gap-0 rounded-[min(var(--dk-toggle-group-radius-sm,calc(var(--radius)*0.75)),10px)] border bg-muted/50 p-0.5";
const ITEM_CLASSES = "rounded hover:bg-muted";
/** A one-of-many segmented control on `@kitora/ui`'s SegmentedControl; the calendar's view switcher and the Gantt's zoom use it. */
function Segmented({ value, options, onChange, labels, titles, label, className, classNames }) {
	return /* @__PURE__ */ jsx(SegmentedControl, {
		"aria-label": label,
		size: "sm",
		value,
		onValueChange: onChange,
		className: cn(ROOT_CLASSES, className),
		"data-sched-part": "segmented",
		children: options.map((o) => /* @__PURE__ */ jsx(IconName, {
			label: titles?.[o],
			hint: true,
			children: /* @__PURE__ */ jsx(SegmentedControlItem, {
				value: o,
				"data-active": o === value ? "" : void 0,
				className: cn(ITEM_CLASSES, classNames?.item, o === value && classNames?.active),
				children: labels[o]
			})
		}, o))
	});
}
//#endregion
export { Segmented };
