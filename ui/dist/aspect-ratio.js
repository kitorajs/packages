import { cn } from "./utils.js";
import { jsx } from "react/jsx-runtime";
//#region src/aspect-ratio.tsx
/**
* The CSS `aspect-ratio` value for `ratio`: a number passes through, a `"w/h"` string is checked and normalised to
* `w / h`. Anything unreadable (zero, negative, not a number) falls back to a square, so a bad prop never collapses
* the box to zero height.
*/
function aspectRatioValue(ratio) {
	if (typeof ratio === "number") return Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
	if (typeof ratio !== "string") return 1;
	const [w, h] = ratio.split("/").map((part) => Number(part.trim()));
	return w !== void 0 && h !== void 0 && w > 0 && h > 0 && Number.isFinite(w) && Number.isFinite(h) ? `${w} / ${h}` : 1;
}
/** A box that keeps a width-to-height ratio as its width changes; its children fill it. */
function AspectRatio({ ratio, className, style, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "aspect-ratio",
		style: {
			"--ratio": aspectRatioValue(ratio),
			...style
		},
		className: cn("relative aspect-(--ratio)", className),
		...props
	});
}
//#endregion
export { AspectRatio, aspectRatioValue };
