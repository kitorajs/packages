"use client";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/confirm-view.tsx
/** Turns the spec a guard returned into view props, filling each missing field from the message catalog; `destructive` falls back to true. */
function confirmViewCopy(spec, messages) {
	return {
		title: spec.title ?? messages.confirmTitle,
		description: spec.description ?? messages.confirmDescription,
		confirmLabel: spec.confirmLabel ?? messages.confirmDiscard,
		cancelLabel: spec.cancelLabel ?? messages.confirmCancel,
		destructive: spec.destructive ?? true
	};
}
/** Unstyled default guard confirm: a heading, a description, and cancel and confirm buttons. Replace it with `OverlayProvider confirmView`. */
function DefaultGuardConfirmView({ title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-confirm": "",
		children: [
			/* @__PURE__ */ jsx("h2", { children: title }),
			/* @__PURE__ */ jsx("p", { children: description }),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onCancel,
				"data-overlay-confirm-cancel": "",
				children: cancelLabel
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onConfirm,
				"data-overlay-confirm-action": "",
				"data-destructive": destructive ? "" : void 0,
				children: confirmLabel
			})
		]
	});
}
//#endregion
export { DefaultGuardConfirmView, confirmViewCopy };
