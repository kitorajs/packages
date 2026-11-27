import { HANDLE_ATTR, HANDLE_FOR_ATTR } from "../dom/env.js";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/drag-handle.tsx
/** The six-dot grip glyph, drawn inline so the ui layer depends on no icon package. */
function GripIcon({ className }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 10 16",
		width: "10",
		height: "16",
		"aria-hidden": "true",
		focusable: "false",
		className,
		children: [
			3,
			8,
			13
		].flatMap((y) => [2.5, 7.5].map((x) => /* @__PURE__ */ jsx("circle", {
			cx: x,
			cy: y,
			r: "1.3",
			fill: "currentColor"
		}, `${x}-${y}`)))
	});
}
/** The default accessible name of a handle. */
const DRAG_HANDLE_LABEL = "Drag to reorder";
/** A grip button that starts drags; see the file header. */
function DragHandle({ for: forId, label = DRAG_HANDLE_LABEL, className, children, ...rest }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": label,
		...forId === void 0 ? { [HANDLE_ATTR]: "" } : { [HANDLE_FOR_ATTR]: forId },
		...rest,
		className: cn("inline-flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing", className),
		children: children ?? /* @__PURE__ */ jsx(GripIcon, {})
	});
}
//#endregion
export { DRAG_HANDLE_LABEL, DragHandle, GripIcon };
