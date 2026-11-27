import { cn } from "./utils.js";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/shimmer.tsx
/** Text that shimmers while `active` (a running step's title, "Thinking…"); plain text otherwise. */
function Shimmer({ as: Tag = "span", active = true, className, ...props }) {
	return /* @__PURE__ */ jsx(Tag, {
		"data-slot": "shimmer",
		"data-active": active ? "" : void 0,
		className: cn(active && "text-muted-foreground motion-safe:animate-shimmer", className),
		...props
	});
}
//#endregion
export { Shimmer };
