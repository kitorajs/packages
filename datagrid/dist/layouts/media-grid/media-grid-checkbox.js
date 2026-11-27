"use client";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
import { Check } from "lucide-react";
//#region src/layouts/media-grid/media-grid-checkbox.tsx
/**
* MediaGrid - Checkbox affordance.
*
* Circle "check" indicator in the top-left of each card. Hidden until
* hover or selection (caller drives via `visible` prop). Click consumes
* the event so the card body click handler doesn't also fire.
*
* Override via `options.Checkbox` to ship a square box, radio dot,
* brand-colored thumbnail, or anything else.
*/
/** The media grid card's default round selection check in the top-left corner, shown on hover or when selected; replace it with `options.Checkbox`. */
function MediaGridCheckbox({ checked, label, visible, onChange }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		role: "checkbox",
		"aria-checked": checked,
		"aria-label": label,
		onClick: (e) => {
			e.stopPropagation();
			onChange(!checked, e);
		},
		onMouseDown: (e) => e.stopPropagation(),
		className: cn("absolute start-2 top-2 z-10 grid size-6 place-items-center rounded-full border-2 transition-all", checked ? "border-primary bg-primary text-primary-foreground opacity-100" : "border-white/80 bg-black/30 text-transparent backdrop-blur-sm", !checked && !visible && "opacity-0 pointer-events-none", !checked && visible && "opacity-100 hover:bg-black/50"),
		children: /* @__PURE__ */ jsx(Check, {
			className: "size-3.5",
			strokeWidth: 3
		})
	});
}
//#endregion
export { MediaGridCheckbox };
