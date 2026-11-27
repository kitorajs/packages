//#region src/ui/pin.ts
/** True for a pin in the leading group (drawn before the unpinned columns). */
function isLeadingPin(pin) {
	return pin === "left" || pin === "start";
}
/** True for a pin in the trailing group (drawn after the unpinned columns). */
function isTrailingPin(pin) {
	return pin === "right" || pin === "end";
}
/** The sticky inset of a pinned cell: a physical side for `left` / `right`, a logical one for `start` / `end`. */
function pinInset(pin, offset) {
	switch (pin) {
		case "left": return { left: offset };
		case "right": return { right: offset };
		case "start": return { insetInlineStart: offset };
		case "end": return { insetInlineEnd: offset };
		default: return {};
	}
}
/** The text alignment of a column's header, cells and footer; no `align` reads as `start`. */
const COLUMN_ALIGN_CLASS = {
	left: "text-left",
	center: "text-center",
	right: "text-right",
	start: "text-start",
	end: "text-end"
};
/**
* The header edge of the last leading or first trailing pinned column: a hairline and a fade over the scrolling columns.
* Literal strings, so Tailwind sees every class; `left` / `right` are the grid's original look, unchanged.
*/
const PIN_EDGE_HEAD = {
	left: "shadow-[inset_-1px_0_0_var(--color-border)] after:pointer-events-none after:absolute after:inset-y-0 after:right-[-8px] after:w-2 after:bg-gradient-to-r after:from-black/8 after:to-transparent dark:after:from-white/8",
	start: "shadow-[inset_-1px_0_0_var(--color-border)] rtl:shadow-[inset_1px_0_0_var(--color-border)] after:pointer-events-none after:absolute after:inset-y-0 after:end-[-8px] after:w-2 after:bg-gradient-to-r rtl:after:bg-gradient-to-l after:from-black/8 after:to-transparent dark:after:from-white/8",
	right: "shadow-[inset_1px_0_0_var(--color-border)] before:pointer-events-none before:absolute before:inset-y-0 before:left-[-8px] before:w-2 before:bg-gradient-to-l before:from-black/8 before:to-transparent dark:before:from-white/8",
	end: "shadow-[inset_1px_0_0_var(--color-border)] rtl:shadow-[inset_-1px_0_0_var(--color-border)] before:pointer-events-none before:absolute before:inset-y-0 before:start-[-8px] before:w-2 before:bg-gradient-to-l rtl:before:bg-gradient-to-r before:from-black/8 before:to-transparent dark:before:from-white/8"
};
/** The body edge of the same columns: the fade only (the row rule already draws the hairline). */
const PIN_EDGE_CELL = {
	left: "after:pointer-events-none after:absolute after:inset-y-0 after:right-[-8px] after:w-2 after:bg-gradient-to-r after:from-black/8 after:to-transparent dark:after:from-white/8",
	start: "after:pointer-events-none after:absolute after:inset-y-0 after:end-[-8px] after:w-2 after:bg-gradient-to-r rtl:after:bg-gradient-to-l after:from-black/8 after:to-transparent dark:after:from-white/8",
	right: "before:pointer-events-none before:absolute before:inset-y-0 before:left-[-8px] before:w-2 before:bg-gradient-to-l before:from-black/8 before:to-transparent dark:before:from-white/8",
	end: "before:pointer-events-none before:absolute before:inset-y-0 before:start-[-8px] before:w-2 before:bg-gradient-to-l rtl:before:bg-gradient-to-r before:from-black/8 before:to-transparent dark:before:from-white/8"
};
//#endregion
export { COLUMN_ALIGN_CLASS, PIN_EDGE_CELL, PIN_EDGE_HEAD, isLeadingPin, isTrailingPin, pinInset };
