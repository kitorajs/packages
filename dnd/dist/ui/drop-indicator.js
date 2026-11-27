import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/drop-indicator.tsx
/** Line thickness, px. */
const DROP_LINE_PX = 2;
/** The edge a `before` / `after` line sits on. */
function edgeOf(position, axis, direction) {
	if (axis === "y") return position === "before" ? "top" : "bottom";
	return position === "before" ? direction === "rtl" ? "right" : "left" : direction === "rtl" ? "left" : "right";
}
/** A drop line or combine ring for one item; see the file header. */
function DropIndicator({ position, axis = "y", direction = "ltr", gap = 0, className }) {
	if (!position) return null;
	if (position === "inside") return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		"data-drop-indicator": "inside",
		className: cn("pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-primary forced-colors:ring-[Highlight] forced-color-adjust-none", className)
	});
	const edge = edgeOf(position, axis, direction);
	const offset = -(gap / 2 + 1);
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		"data-drop-indicator": edge,
		style: axis === "y" ? {
			[edge]: offset,
			left: 0,
			right: 0,
			height: 2
		} : {
			[edge]: offset,
			top: 0,
			bottom: 0,
			width: 2
		},
		className: cn("pointer-events-none absolute z-10 rounded-full bg-primary forced-colors:bg-[Highlight] forced-color-adjust-none", className)
	});
}
//#endregion
export { DROP_LINE_PX, DropIndicator };
