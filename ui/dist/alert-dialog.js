"use client";
import { asChildProp, cn } from "./utils.js";
import { Button } from "./button.js";
import { AlertDialog as AlertDialog$1, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/alert-dialog.tsx
/** A modal dialog that asks the user to confirm or cancel; `AlertDialog.Root` from @kitora/primitives. */
function AlertDialog({ ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Root, {
		"data-slot": "alert-dialog",
		...props
	});
}
/** The control that opens the alert dialog; takes `asChild` as well as `render`. */
function AlertDialogTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Trigger, {
		"data-slot": "alert-dialog-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** Moves the alert dialog's backdrop and panel to the end of the document (or into `container`). */
function AlertDialogPortal({ ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Portal, {
		"data-slot": "alert-dialog-portal",
		...props
	});
}
/** The dimmed backdrop behind the alert dialog, fading in and out. */
function AlertDialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Backdrop, {
		"data-slot": "alert-dialog-overlay",
		className: cn("fixed inset-0 isolate z-50 bg-[color:var(--dk-dialog-backdrop,color-mix(in_oklab,#000_10%,transparent))] duration-100 [--tw-animation-duration:var(--dk-motion-duration)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0", className),
		...props
	});
}
/**
* The alert dialog. It opens with focus on its `AlertDialogCancel` when it has one (WAI-ARIA APG alertdialog: the least destructive action
* takes focus, so an Enter pressed out of habit cancels instead of deleting); without one, the primitives' default (the first tab stop, or
* the popup itself after a touch). `initialFocus` overrides it as on the primitive (`false`, `true`, a ref or a function).
*/
function AlertDialogContent({ className, size = "default", container, initialFocus, ref, ...props }) {
	const popupRef = React.useRef(null);
	const mergedRef = useMergedRefs(ref, popupRef);
	const cancelFirst = React.useCallback((openMethod) => popupRef.current?.querySelector("[data-slot=\"alert-dialog-cancel\"]") ?? (openMethod === "touch" ? popupRef.current ?? true : true), []);
	return /* @__PURE__ */ jsxs(AlertDialogPortal, {
		container,
		children: [/* @__PURE__ */ jsx(AlertDialogOverlay, {}), /* @__PURE__ */ jsx(AlertDialog$1.Popup, {
			"data-slot": "alert-dialog-content",
			"data-size": size,
			ref: mergedRef,
			initialFocus: initialFocus === void 0 ? cancelFirst : initialFocus,
			className: cn("group/alert-dialog-content fixed top-[var(--dk-dialog-top,50%)] left-1/2 z-50 grid w-full -translate-x-1/2 translate-y-[var(--dk-dialog-shift,-50%)] gap-4 rounded-t-[var(--dk-dialog-radius-top,calc(var(--radius)*1.25))] rounded-b-[var(--dk-dialog-radius,calc(var(--radius)*1.25))] bg-popover p-4 text-popover-foreground shadow-[shadow:var(--dk-dialog-shadow,0_0_#0000)] ring-1 ring-foreground/10 duration-100 outline-none data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-dialog-enter-scale,0.95)] data-open:[--tw-enter-translate-y:var(--dk-dialog-enter-y,0)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-dialog-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-dialog-enter-scale,0.95)] data-closed:[--tw-exit-translate-y:var(--dk-dialog-enter-y,0)]", className),
			...props
		})]
	});
}
/** The top of the alert dialog's panel: title, description and an optional `AlertDialogMedia`, centred on small screens. */
function AlertDialogHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-dialog-header",
		className: cn("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-start sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", className),
		...props
	});
}
/** The band at the bottom of the alert dialog's panel holding the cancel and action buttons. */
function AlertDialogFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-dialog-footer",
		className: cn("-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-[var(--dk-dialog-radius,calc(var(--radius)*1.25))] border-t-[length:var(--dk-dialog-footer-rule,1px)] bg-[color:var(--dk-dialog-footer-bg,color-mix(in_oklab,var(--muted)_50%,transparent))] p-4 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", className),
		...props
	});
}
/** An icon tile in the alert dialog's header, beside or above the title. */
function AlertDialogMedia({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-dialog-media",
		className: cn("mb-2 inline-flex size-10 items-center justify-center rounded-md bg-muted sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-6", className),
		...props
	});
}
/** The alert dialog's heading; names the dialog for assistive tech. */
function AlertDialogTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Title, {
		"data-slot": "alert-dialog-title",
		className: cn("font-heading text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2", className),
		...props
	});
}
/** The alert dialog's supporting text; describes the dialog for assistive tech. */
function AlertDialogDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Description, {
		"data-slot": "alert-dialog-description",
		className: cn("text-sm text-balance text-muted-foreground md:text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground", className),
		...props
	});
}
/** The confirming button in the alert dialog's footer: a plain `Button`, so it does not close the dialog on its own. */
function AlertDialogAction({ className, ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		"data-slot": "alert-dialog-action",
		className: cn(className),
		...props
	});
}
/** The button that closes the alert dialog without acting; an outline `Button`, and the part that takes focus when the dialog opens. */
function AlertDialogCancel({ className, variant = "outline", size = "default", ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Close, {
		"data-slot": "alert-dialog-cancel",
		className: cn(className),
		render: /* @__PURE__ */ jsx(Button, {
			variant,
			size
		}),
		...props
	});
}
/** Connects a `AlertDialog` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
const createAlertDialogHandle = AlertDialog$1.createHandle;
//#endregion
export { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogOverlay, AlertDialogPortal, AlertDialogTitle, AlertDialogTrigger, createAlertDialogHandle };
