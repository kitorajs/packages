"use client";
import { chipClass, cn } from "./styles.js";
import { XIcon } from "./parts.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/chips.tsx
/** One value as a chip with an × (out of the tab order: Backspace in the input removes the last one). */
function Chip({ children, removeLabel, onRemove, className }) {
	return /* @__PURE__ */ jsxs("span", {
		className: cn(chipClass, className),
		children: [/* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			children
		}), onRemove ? /* @__PURE__ */ jsx("button", {
			type: "button",
			tabIndex: -1,
			"aria-label": removeLabel,
			className: "grid size-4 place-items-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground",
			onPointerDown: (event) => event.preventDefault(),
			onClick: (event) => {
				event.stopPropagation();
				onRemove();
			},
			children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
		}) : null]
	});
}
//#endregion
export { Chip };
