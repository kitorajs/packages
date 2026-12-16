"use client";
import { cn } from "./utils.js";
import { AnchoredTooltip, ToggletipLiveRegion } from "./tooltip.js";
import * as React from "react";
//#region src/truncate-reveal.ts
/** The button: a ghost icon button's look, 20px square. */
const BUTTON_CLASS = "inline-flex size-5 shrink-0 items-center justify-center self-center rounded-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-expanded:bg-muted aria-expanded:text-foreground";
/** Three dots (the "more" icon), drawn inline. */
const DOTS = React.createElement("svg", {
	"aria-hidden": true,
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	fill: "currentColor"
}, React.createElement("circle", {
	cx: 5,
	cy: 12,
	r: 2
}), React.createElement("circle", {
	cx: 12,
	cy: 12,
	r: 2
}), React.createElement("circle", {
	cx: 19,
	cy: 12,
	r: 2
}));
/** Marks the bubble, so a press inside it does not close it. */
const BUBBLE_ATTR = "data-truncate-reveal-bubble";
/**
* Keeps a press inside the bubble out of the React parents (a portal's events bubble through the React tree, not the
* DOM one), like `ContextualHelp`'s panel: reading the whole text never also presses the row or card it sits in.
*/
function stopPress(event) {
	event.stopPropagation();
}
/** The "show all" button and its bubble with the whole text. */
function TruncatedTextReveal({ label, side, align, className, children }) {
	const [button, setButton] = React.useState(null);
	const [open, setOpen] = React.useState(false);
	React.useEffect(() => {
		if (!open || !button) return void 0;
		const onKey = (event) => {
			if (event.key !== "Escape") return;
			setOpen(false);
			button.focus();
		};
		const onDown = (event) => {
			const target = event.target;
			if (target && (button.contains(target) || target.closest?.(`[${BUBBLE_ATTR}]`))) return;
			setOpen(false);
		};
		document.addEventListener("keydown", onKey, true);
		document.addEventListener("pointerdown", onDown, true);
		return () => {
			document.removeEventListener("keydown", onKey, true);
			document.removeEventListener("pointerdown", onDown, true);
		};
	}, [open, button]);
	return React.createElement(React.Fragment, null, React.createElement("button", {
		ref: setButton,
		type: "button",
		"aria-label": label,
		"aria-expanded": open,
		"data-truncate-reveal": "",
		onClick: () => setOpen((was) => !was),
		className: BUTTON_CLASS
	}, DOTS), open ? React.createElement(AnchoredTooltip, {
		anchor: button,
		open: true,
		side,
		align,
		"aria-hidden": false,
		"aria-label": label,
		[BUBBLE_ATTR]: "",
		onClick: stopPress,
		onDoubleClick: stopPress,
		className: cn("max-w-[min(32rem,calc(100vw-1rem))] [overflow-wrap:anywhere] whitespace-normal", className)
	}, React.createElement(ToggletipLiveRegion, null, children)) : null);
}
//#endregion
export { TruncatedTextReveal as default };
