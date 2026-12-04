import { cn } from "./utils.js";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/label.tsx
/** A form label; the caller associates it, with `htmlFor` or by wrapping the control. Its text can be selected and copied like any other text on the page. */
function Label({ className, htmlFor, required, children, ...props }) {
	return /* @__PURE__ */ jsxs("label", {
		htmlFor,
		"data-slot": "label",
		"data-required": required ? "" : void 0,
		className: cn("flex items-center gap-2 text-sm leading-none font-medium group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50", className),
		...props,
		children: [children, required ? /* @__PURE__ */ jsx("span", {
			"data-slot": "label-required",
			"aria-hidden": "true",
			className: "-ms-1.5 text-destructive",
			children: "*"
		}) : null]
	});
}
//#endregion
export { Label };
