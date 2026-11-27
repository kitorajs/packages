"use client";
import { cn } from "./utils.js";
import { CheckboxGroup as CheckboxGroup$1 } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/checkbox-group.tsx
/** A group of checkboxes sharing one array value, laid out as a column or a wrapping row; `CheckboxGroup` from @kitora/primitives. */
function CheckboxGroup({ className, orientation, ...props }) {
	return /* @__PURE__ */ jsx(CheckboxGroup$1, {
		"data-slot": "checkbox-group",
		"data-orientation": orientation,
		className: cn("flex w-full flex-col items-start gap-2", orientation === "horizontal" && "flex-row flex-wrap items-center gap-x-4 gap-y-2", className),
		...props
	});
}
//#endregion
export { CheckboxGroup };
