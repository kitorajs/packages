"use client";
import { createContext, useContext } from "react";
//#region src/ui/presentation.ts
/** Centre-modal widths (O30). `auto` = the content's width up to the viewport; `fit` = shrink-wrap with no max. */
const MODAL_SIZES = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl",
	"auto",
	"fit"
];
/** `body` = the header/footer stay put and the body scrolls; `overlay` = the whole dialog scrolls inside the viewport (O29). */
const MODAL_SCROLLS = ["body", "overlay"];
/** Logical sides: `start`/`end` follow `dir` (RTL mirrors them and the swipe). */
const SHEET_SIDES = [
	"start",
	"end",
	"top",
	"bottom"
];
/** Named sheet widths; a number is pixels. */
const SHEET_WIDTHS = {
	sm: 320,
	md: 400,
	lg: 560,
	xl: 720
};
/** Resize clamps for `resizable` sheets: below this a sheet stops being useful; the max keeps a strip of page visible. */
const SHEET_MIN_WIDTH = 280;
/** Largest fraction of the viewport width a resized sheet may take. */
const SHEET_MAX_VIEWPORT_FRACTION = .92;
/** The defaults per kind: a blocking decision is narrow, everything else medium. */
function defaultPresentation(kind) {
	return {
		size: kind === "alertdialog" ? "sm" : "md",
		scroll: "body",
		side: "end",
		width: "md",
		resizable: false,
		persistWidthKey: null,
		snapPoints: null,
		snapPoint: void 0,
		defaultSnapPoint: void 0,
		onSnapPointChange: null,
		indent: false,
		handle: true,
		className: null
	};
}
/** Carries a preset's presentation to `ModalRoot` around `<Overlay.Content>`. */
const PresentationContext = /* @__PURE__ */ createContext(null);
/**
* The presentation for an entry of `kind`: the opener's `presentation` option
* when it gave one, else the nearest preset's context, merged key by key over
* the kind's defaults so an explicit `undefined` keeps the default.
*/
function usePresentation(kind, fromOptions) {
	const inherited = useContext(PresentationContext);
	const given = fromOptions ?? inherited;
	const d = defaultPresentation(kind);
	if (!given) return d;
	return {
		size: given.size ?? d.size,
		scroll: given.scroll ?? d.scroll,
		side: given.side ?? d.side,
		width: given.width ?? d.width,
		resizable: given.resizable ?? d.resizable,
		persistWidthKey: given.persistWidthKey ?? d.persistWidthKey,
		snapPoints: given.snapPoints ?? d.snapPoints,
		snapPoint: given.snapPoint,
		defaultSnapPoint: given.defaultSnapPoint ?? d.defaultSnapPoint,
		onSnapPointChange: given.onSnapPointChange ?? d.onSnapPointChange,
		indent: given.indent ?? d.indent,
		handle: given.handle ?? d.handle,
		className: given.className ?? d.className
	};
}
/** The pixel width of a sheet width token or number. */
function sheetWidthPx(width) {
	return typeof width === "number" ? width : SHEET_WIDTHS[width];
}
//#endregion
export { MODAL_SCROLLS, MODAL_SIZES, PresentationContext, SHEET_MAX_VIEWPORT_FRACTION, SHEET_MIN_WIDTH, SHEET_SIDES, SHEET_WIDTHS, defaultPresentation, sheetWidthPx, usePresentation };
