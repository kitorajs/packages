"use client";
import { asChildProp, cn } from "./utils.js";
import { CloseButton } from "./close-button.js";
import { Dialog, useDirection } from "@kitora/primitives/react";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { resolveLogicalSide } from "@kitora/primitives/core";
//#region src/sheet.tsx
/** The widths of a side panel above today's (`sm`, the base string's `sm:max-w-sm`), added only when asked for. Top and bottom sheets span the width. */
const SHEET_SIZE_CLASS = {
	sm: "",
	md: "data-[side=left]:sm:max-w-[480px] data-[side=right]:sm:max-w-[480px]",
	lg: "data-[side=left]:sm:max-w-[560px] data-[side=right]:sm:max-w-[560px]",
	xl: "data-[side=left]:sm:max-w-[720px] data-[side=right]:sm:max-w-[720px]",
	full: "data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-none data-[side=right]:sm:max-w-none"
};
/** The root of a sheet, a dialog that slides in from an edge: holds the open state; `Dialog.Root` from @kitora/primitives. */
function Sheet({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Root, {
		"data-slot": "sheet",
		...props
	});
}
/** The element that opens the sheet; `asChild` renders your own element as the trigger. */
function SheetTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Trigger, {
		"data-slot": "sheet-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** A button that closes the sheet ("Cancel", "Done"); `asChild` renders your own element as the button. */
function SheetClose({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Close, {
		"data-slot": "sheet-close",
		...props,
		...asChildProp(asChild, children)
	});
}
/** Moves the sheet into a portal (`document.body`, or `container`); `SheetContent` draws one for you. */
function SheetPortal({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Portal, {
		"data-slot": "sheet-portal",
		...props
	});
}
/** The layer behind the sheet that blocks the page (transparent unless a design language dims it); `SheetContent` draws one for you. */
function SheetOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Backdrop, {
		"data-slot": "sheet-overlay",
		className: cn("fixed inset-0 z-50 bg-[color:var(--dk-sheet-backdrop,transparent)]", className),
		...props
	});
}
/**
* The sheet panel: portal, overlay and popup in one, sliding in from `side` (a physical side, or `start` / `end` by the reading
* direction), as wide as `size`, with a close button in the corner unless `showCloseButton={false}`.
*/
function SheetContent({ className, children, side = "right", size = "sm", showCloseButton = true, closeLabel = "Close", container, ...props }) {
	const resolvedSide = resolveLogicalSide(side, useDirection());
	return /* @__PURE__ */ jsxs(SheetPortal, {
		container,
		children: [/* @__PURE__ */ jsx(SheetOverlay, {}), /* @__PURE__ */ jsxs(Dialog.Popup, {
			"data-slot": "sheet-content",
			"data-side": resolvedSide,
			className: cn("fixed z-50 flex flex-col gap-4 bg-[color:var(--dk-sheet-bg,var(--popover))] [backdrop-filter:var(--dk-sheet-filter,none)] bg-clip-padding text-sm text-popover-foreground border-border-strong transition duration-[calc(200ms*var(--dk-motion-time,1))] ease-in-out motion-reduce:transition-none shadow-[shadow:var(--dk-sheet-shadow,0_24px_48px_-12px_rgb(0_0_0/0.25),0_0_0_1px_rgb(0_0_0/0.05))] data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", SHEET_SIZE_CLASS[size], className),
			...props,
			children: [children, showCloseButton && /* @__PURE__ */ jsx(Dialog.Close, {
				"data-slot": "sheet-close",
				render: /* @__PURE__ */ jsx(CloseButton, {
					"data-slot": "sheet-close",
					label: closeLabel,
					className: "absolute top-3 end-3"
				})
			})]
		})]
	});
}
/** A padded column for the title and description at the top of the sheet. */
function SheetHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "sheet-header",
		className: cn("flex flex-col gap-0.5 p-4", className),
		...props
	});
}
/** The scrolling middle of a sheet, between `SheetHeader` and `SheetFooter`: it takes the room left and scrolls, so both stay in view. */
function SheetBody({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "sheet-body",
		className: cn("min-h-0 flex-1 overflow-y-auto px-4", className),
		...props
	});
}
/** A padded column pushed to the bottom of the sheet, for its actions. */
function SheetFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "sheet-footer",
		className: cn("mt-auto flex flex-col gap-2 p-4", className),
		...props
	});
}
/** The sheet's heading; it names the dialog. */
function SheetTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Title, {
		"data-slot": "sheet-title",
		className: cn("font-heading text-base font-medium text-foreground", className),
		...props
	});
}
/** Muted text under the title; it describes the dialog. */
function SheetDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Description, {
		"data-slot": "sheet-description",
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
//#endregion
export { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetOverlay, SheetPortal, SheetTitle, SheetTrigger };
