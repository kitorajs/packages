"use client";
import { Overlay } from "../react/overlay.js";
import { AUTOFOCUS_ATTRIBUTE } from "./autofocus.js";
import { useUiMessages } from "./messages.js";
import { OverlayBody, OverlayFooter, OverlayHeader } from "./parts.js";
import { PresetOverlay } from "./preset.js";
import { EnsureOverlayUi } from "./provider.js";
import { useLayoutEffect } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { X } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/field-overlay.tsx
/** The sheet's own height cap: room above it for the page it covers. */
const SHEET_MAX_HEIGHT = "max-h-[85dvh]";
/** Bottom padding that clears the home indicator (`env(safe-area-inset-bottom)`), at least 1rem. */
const SAFE_BOTTOM = "pb-[max(1rem,env(safe-area-inset-bottom))]";
/**
* A bottom sheet for a picker: the title and a "Done" button, a scrolling
* body, an optional pinned footer, and padding for the home indicator. Modal:
* focus is trapped inside, Escape and swipe-down close it, the page does not
* scroll. Renders under the app's overlay provider, or a local one.
*/
function FieldSheet({ open, onOpenChange, title, children, initialFocus, closeLabel, closeButton = true, footer, className, bodyClassName, dir }) {
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(PresetOverlay, {
		kind: "dialog",
		surface: "bottom-sheet",
		presentation: { className: cn(SHEET_MAX_HEIGHT, className) },
		open,
		onOpenChange: (next) => onOpenChange(next),
		content: /* @__PURE__ */ jsx("div", {
			dir,
			className: "contents",
			children: /* @__PURE__ */ jsx(FieldSheetBody, {
				title,
				initialFocus,
				closeLabel,
				closeButton,
				footer,
				bodyClassName,
				children
			})
		})
	}) });
}
function FieldSheetBody({ title, children, initialFocus, closeLabel, closeButton, footer, bodyClassName }) {
	const messages = useUiMessages();
	useLayoutEffect(() => {
		const el = initialFocus?.current;
		if (!el) return void 0;
		el.setAttribute(AUTOFOCUS_ATTRIBUTE, "");
		return () => el.removeAttribute(AUTOFOCUS_ATTRIBUTE);
	}, [initialFocus]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			className: "items-center border-b-0 pt-1 pb-2",
			title: /* @__PURE__ */ jsx(TruncatedText, {
				className: "block",
				children: title
			}),
			closeButton: false,
			actions: closeButton ? /* @__PURE__ */ jsxs(Overlay.Close, {
				render: /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-slot": "field-sheet-done",
					className: "inline-flex h-8 items-center gap-1 rounded-md px-2 text-[13px] font-medium text-primary hover:bg-accent pointer-coarse:h-11"
				}),
				children: [/* @__PURE__ */ jsx(X, {
					className: "size-3.5",
					"aria-hidden": true
				}), closeLabel ?? messages.done]
			}) : null
		}),
		/* @__PURE__ */ jsx(OverlayBody, {
			className: cn("px-3 pt-0 text-[14px] [&_[data-slot=calendar]]:mx-auto", footer ? "pb-3" : SAFE_BOTTOM, bodyClassName),
			children
		}),
		footer ? /* @__PURE__ */ jsx(OverlayFooter, {
			className: cn("rounded-none bg-popover px-3 pt-2", SAFE_BOTTOM),
			children: footer
		}) : null
	] });
}
/**
* Renders a picker body on the right surface: `popover(children)` for the
* popover, a {@link FieldSheet} for the sheet. The caller keeps its own open
* state and trigger, and gates its popover root with
* `open && surface === "popover"` so only one of the two is ever open.
*/
function FieldOverlay({ surface, popover, sheetClassName, ...sheet }) {
	if (surface === "popover") return sheet.open ? popover(sheet.children) : null;
	return /* @__PURE__ */ jsx(FieldSheet, {
		...sheet,
		className: sheetClassName
	});
}
//#endregion
export { FieldOverlay, FieldSheet };
