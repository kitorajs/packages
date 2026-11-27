import { cn } from "./utils.js";
import { jsx } from "react/jsx-runtime";
//#region src/skeleton.tsx
/** A pulsing muted block that holds the place of content while it loads; size and shape it with `className`. */
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "skeleton",
		className: cn("animate-pulse motion-reduce:animate-none rounded-[var(--dk-skeleton-radius,calc(var(--radius)*1))] bg-[color:var(--dk-skeleton-bg,var(--muted))]", className),
		...props
	});
}
//#endregion
export { Skeleton };
