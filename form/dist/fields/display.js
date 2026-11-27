"use client";
import { Field } from "../react/components.js";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/fields/display.tsx
/** Visual tones of {@link DisplayField}; the canonical list for docs and pickers. */
const DISPLAY_TONES = ["total", "inline"];
/** Class per tone; targets the headless markup (`span` = label, `output` = value). */
const DISPLAY_TONE_CLASS = {
	total: "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-md bg-muted px-3 py-2 text-[13px] [&_output]:font-semibold [&_output]:tabular-nums [&_span]:text-muted-foreground [&_[data-display-error]]:basis-full [&_[data-display-error]]:text-xs [&_[data-display-error]]:text-destructive [&_[data-display-warning]]:basis-full [&_[data-display-warning]]:text-xs [&_[data-display-warning]]:text-amber-700 dark:[&_[data-display-warning]]:text-amber-400",
	inline: "flex flex-wrap items-baseline gap-x-2 text-[13px] [&_output]:font-semibold [&_output]:tabular-nums [&_span]:text-muted-foreground [&_[data-display-error]]:basis-full [&_[data-display-error]]:text-xs [&_[data-display-error]]:text-destructive [&_[data-display-warning]]:basis-full [&_[data-display-warning]]:text-xs [&_[data-display-warning]]:text-amber-700 dark:[&_[data-display-warning]]:text-amber-400"
};
/** `Field.Display` with the catalog look; `className` merges after the tone's class. */
function DisplayField({ tone = "total", className, ...rest }) {
	return /* @__PURE__ */ jsx(Field.Display, {
		...rest,
		className: cn(DISPLAY_TONE_CLASS[tone], className)
	});
}
//#endregion
export { DISPLAY_TONES, DISPLAY_TONE_CLASS, DisplayField };
