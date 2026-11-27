"use client";
import { Popover as Popover$1 } from "./anchored/popover.js";
import "./autofocus.js";
import { ConfirmButtons, ConfirmFields, useConfirmModel } from "./confirm.js";
import { useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Popover } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/popconfirm.tsx
/**
* The inside of an anchored confirm: description, the shared fields and buttons. The title is not here: the `Popover` draws it as the
* popup's `Title`, so it names the popup. Internal to the kit (the barrel exports `Popconfirm` only).
*/
function PopconfirmBody({ description, destructive = false, confirmLabel, cancelLabel, action, requireText, icon }) {
	const model = useConfirmModel({
		action,
		requireText
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-popconfirm": "",
		className: "flex flex-col gap-2",
		children: [
			description ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-2",
				children: [icon ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: cn("mt-px grid shrink-0 place-items-center [&_svg]:size-3.5", destructive ? "text-destructive" : "text-muted-foreground"),
					children: icon
				}) : null, /* @__PURE__ */ jsx(Popover.Description, {
					className: "text-xs text-muted-foreground",
					children: description
				})]
			}) : null,
			/* @__PURE__ */ jsx(ConfirmFields, { model }),
			/* @__PURE__ */ jsx("div", {
				"data-overlay-popconfirm-actions": "",
				className: "flex flex-wrap items-center justify-end gap-2",
				children: /* @__PURE__ */ jsx(ConfirmButtons, {
					model,
					destructive,
					confirmLabel,
					cancelLabel,
					focus: "cancel"
				})
			})
		]
	});
}
/**
* A focus target that is found when the popup opens, not when it renders: the autofocus-marked control inside the body (Cancel, or the
* typed-text field). The anchored surface reads `initialFocus.current` after the popup has mounted, so the lookup sees the real buttons.
*/
function useAutofocusTarget(body) {
	const target = useRef(null);
	target.current ??= { get current() {
		return body.current?.querySelector(`[data-overlay-autofocus]`) ?? null;
	} };
	return target.current;
}
/** See the file header. */
function Popconfirm({ trigger, title, description, destructive, confirmLabel, cancelLabel, action, requireText, icon, onConfirm, onCancel, onResult, className, side = "top", ...popover }) {
	const body = useRef(null);
	const initialFocus = useAutofocusTarget(body);
	return /* @__PURE__ */ jsx(Popover$1, {
		...popover,
		side,
		trigger,
		title,
		initialFocus,
		className: cn("w-72", className),
		onResult: (result) => {
			if (result.status === "resolved" && result.value) onConfirm?.();
			else onCancel?.();
			onResult?.(result);
		},
		children: /* @__PURE__ */ jsx("div", {
			ref: body,
			className: "contents",
			children: /* @__PURE__ */ jsx(PopconfirmBody, {
				description,
				destructive,
				confirmLabel,
				cancelLabel,
				action,
				requireText,
				icon
			})
		})
	});
}
//#endregion
export { Popconfirm, PopconfirmBody };
