"use client";
import { useMessages } from "../react/messages.js";
import { OverlayBoundary } from "./overlay-boundary.js";
import { useCallback, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AUTOFOCUS_ATTRIBUTE, OverlayBody, OverlayFooter, OverlayHeader, PresetOverlay, useOverlay } from "@kitora/overlay";
import { Drawer } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
//#region src/fields/confirm.tsx
/** Marks the button the overlay kit focuses first: Cancel for a destructive ask, the action otherwise. */
const autofocus = { [AUTOFOCUS_ATTRIBUTE]: "" };
/** An async, styled confirm dialog (see the module comment). */
function useConfirm() {
	const [request, setRequest] = useState(null);
	const pending = useRef(null);
	const settle = useCallback((ok) => {
		pending.current?.(ok);
		pending.current = null;
		setRequest(null);
	}, []);
	return {
		confirm: useCallback((next) => {
			pending.current?.(false);
			setRequest(next);
			return new Promise((resolve) => {
				pending.current = resolve;
			});
		}, []),
		dialog: /* @__PURE__ */ jsx(OverlayBoundary, { children: /* @__PURE__ */ jsx(PresetOverlay, {
			kind: "alertdialog",
			surface: "center",
			presentation: { size: "sm" },
			open: request !== null,
			onResult: (result) => settle(result.status === "resolved" && result.value),
			content: request ? /* @__PURE__ */ jsx(ConfirmRequestBody, { request }) : null
		}) })
	};
}
/** The alert dialog's content: title, the (block) body as its description, Cancel + the action. */
function ConfirmRequestBody({ request }) {
	const msg = useMessages();
	const ctl = useOverlay();
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			title: request.title,
			closeButton: false
		}),
		request.body ? /* @__PURE__ */ jsx(OverlayBody, { children: /* @__PURE__ */ jsx(Drawer.Description, {
			render: /* @__PURE__ */ jsx("div", {}),
			className: "text-xs text-muted-foreground",
			children: request.body
		}) }) : null,
		/* @__PURE__ */ jsxs(OverlayFooter, { children: [/* @__PURE__ */ jsx(Button, {
			size: "sm",
			variant: "outline",
			onClick: () => void ctl.close("close-button"),
			...request.destructive ? autofocus : {},
			children: request.cancelLabel ?? msg.t("dialog.cancel")
		}), /* @__PURE__ */ jsx(Button, {
			size: "sm",
			variant: request.destructive ? "destructive" : "default",
			onClick: () => ctl.resolve(true),
			...request.destructive ? {} : autofocus,
			children: request.confirmLabel ?? msg.t("dialog.confirm")
		})] })
	] });
}
//#endregion
export { useConfirm };
