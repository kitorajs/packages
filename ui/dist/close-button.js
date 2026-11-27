import { cn } from "./utils.js";
import { IconButton } from "./icon-button.js";
import { XIcon } from "lucide-react";
import { jsx } from "react/jsx-runtime";
//#region src/close-button.tsx
/**
* A pointer target of at least 24×24 under a fine pointer, for the `xs` size. `min(0px, (100% - 24px) / 2)` is a negative inset for a
* box under 24px and 0 for a larger one. Fine pointers only, so it never competes with Button's 44px coarse-pointer
* area (`BUTTON_HIT_AREA_CLASS`).
*/
const MIN_HIT_AREA_CLASS = "pointer-fine:after:absolute pointer-fine:after:inset-x-[min(0px,calc((100%-24px)/2))] pointer-fine:after:inset-y-[min(0px,calc((100%-24px)/2))]";
/**
* Ghost keeps the button's own text colour (not IconButton's muted one), so the close buttons that were plain
* ghost `Button`s draw the same pixels; a caller that wants it muted passes `text-muted-foreground`.
*/
const TEXT_CLASS = "text-foreground/80 hover:text-foreground";
/** The × button every dismissable surface draws: a ghost `IconButton` with an × icon, named "Close" unless `label` says otherwise. */
function CloseButton({ label = "Close", variant = "ghost", size, tooltip = false, className, children, ...rest }) {
	return /* @__PURE__ */ jsx(IconButton, {
		"data-slot": "close-button",
		...rest,
		label,
		variant,
		size,
		tooltip,
		className: cn(variant === "ghost" && TEXT_CLASS, size === "xs" && MIN_HIT_AREA_CLASS, className),
		children: children ?? /* @__PURE__ */ jsx(XIcon, { "aria-hidden": "true" })
	});
}
//#endregion
export { CloseButton };
