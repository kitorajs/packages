"use client";
import { asChildProp, cn } from "./utils.js";
import { Button } from "./button.js";
import { CloseButton } from "./close-button.js";
import { Dialog as Dialog$1 } from "@kitora/primitives/react";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/dialog.tsx
/** The widths above today's (`sm`, the base string's `sm:max-w-sm`): added only when asked for, so the default class string is unchanged. */
const DIALOG_SIZE_CLASS = {
	sm: "",
	md: "sm:max-w-[480px]",
	lg: "sm:max-w-[640px]",
	xl: "sm:max-w-[880px]",
	full: "sm:max-w-[calc(100%-2rem)]"
};
/** A modal window over the page; `Dialog.Root` from @kitora/primitives. */
function Dialog({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Root, {
		"data-slot": "dialog",
		...props
	});
}
/** The control that opens the dialog; takes `asChild` as well as `render`. */
function DialogTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Trigger, {
		"data-slot": "dialog-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** Moves the dialog's backdrop and panel to the end of the document (or into `container`). */
function DialogPortal({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Portal, {
		"data-slot": "dialog-portal",
		...props
	});
}
/** A control that closes the dialog; takes `asChild` as well as `render`. */
function DialogClose({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Close, {
		"data-slot": "dialog-close",
		...props,
		...asChildProp(asChild, children)
	});
}
/** The dimmed backdrop behind the dialog, fading in and out. */
function DialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Backdrop, {
		"data-slot": "dialog-overlay",
		className: cn("fixed inset-0 isolate z-50 bg-[color:var(--dk-dialog-backdrop,color-mix(in_oklab,#000_10%,transparent))] duration-100 [--tw-animation-duration:var(--dk-motion-duration)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0", className),
		...props
	});
}
/** The dialog's panel, portalled and centred over a backdrop, with a × close button and a choice of widths. */
function DialogContent({ className, children, showCloseButton = true, closeLabel = "Close", size = "sm", container, ...props }) {
	return /* @__PURE__ */ jsxs(DialogPortal, {
		container,
		children: [/* @__PURE__ */ jsx(DialogOverlay, {}), /* @__PURE__ */ jsxs(Dialog$1.Popup, {
			"data-slot": "dialog-content",
			"data-size": size,
			className: cn("fixed top-[var(--dk-dialog-top,50%)] left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 translate-y-[var(--dk-dialog-shift,-50%)] gap-4 rounded-t-[var(--dk-dialog-radius-top,calc(var(--radius)*1.25))] rounded-b-[var(--dk-dialog-radius,calc(var(--radius)*1.25))] bg-popover p-4 text-sm text-popover-foreground shadow-[shadow:var(--dk-dialog-shadow,0_0_#0000)] ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-dialog-enter-scale,0.95)] data-open:[--tw-enter-translate-y:var(--dk-dialog-enter-y,0)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-dialog-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-dialog-enter-scale,0.95)] data-closed:[--tw-exit-translate-y:var(--dk-dialog-enter-y,0)] has-data-[slot=dialog-body]:flex has-data-[slot=dialog-body]:max-h-[calc(100dvh-2rem)] has-data-[slot=dialog-body]:flex-col", DIALOG_SIZE_CLASS[size], className),
			...props,
			children: [children, showCloseButton && /* @__PURE__ */ jsx(Dialog$1.Close, {
				"data-slot": "dialog-close",
				render: /* @__PURE__ */ jsx(CloseButton, {
					"data-slot": "dialog-close",
					label: closeLabel,
					className: "absolute top-2 end-2"
				})
			})]
		})]
	});
}
/** The top of the dialog's panel: the title and description, stacked. */
function DialogHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-header",
		className: cn("flex flex-col gap-2", className),
		...props
	});
}
/**
* The scrolling middle of a long dialog, between `DialogHeader` and `DialogFooter`: while the dialog holds one it is capped at the viewport
* and only this scrolls. It runs to the dialog's edges (the padding moves inside) so its scrollbar sits at the edge, not in the content.
*/
function DialogBody({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-body",
		className: cn("-mx-4 min-h-0 flex-1 overflow-y-auto px-4", className),
		...props
	});
}
/** The band at the bottom of the dialog's panel holding its actions, optionally with a close button. */
function DialogFooter({ className, showCloseButton = false, closeLabel = "Close", children, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "dialog-footer",
		className: cn("-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-[var(--dk-dialog-radius,calc(var(--radius)*1.25))] border-t-[length:var(--dk-dialog-footer-rule,1px)] bg-[color:var(--dk-dialog-footer-bg,color-mix(in_oklab,var(--muted)_50%,transparent))] p-4 sm:flex-row sm:justify-end", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ jsx(Dialog$1.Close, {
			render: /* @__PURE__ */ jsx(Button, { variant: "outline" }),
			children: closeLabel
		})]
	});
}
/** The dialog's heading; names the dialog for assistive tech. */
function DialogTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Title, {
		"data-slot": "dialog-title",
		className: cn("font-heading text-base leading-none font-medium", className),
		...props
	});
}
/** The dialog's supporting text; describes the dialog for assistive tech. */
function DialogDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Description, {
		"data-slot": "dialog-description",
		className: cn("text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground", className),
		...props
	});
}
/** Connects a `Dialog` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
const createDialogHandle = Dialog$1.createHandle;
//#endregion
export { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, createDialogHandle };
