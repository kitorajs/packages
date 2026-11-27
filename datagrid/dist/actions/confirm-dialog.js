"use client";
import "react";
import { jsx } from "react/jsx-runtime";
import { Confirm, EnsureOverlayUi } from "@kitora/overlay";
//#region src/actions/confirm-dialog.tsx
/**
* Reusable confirm dialog on the overlay kit's `Confirm` (an `alertdialog`:
* no outside dismiss, focus starts on Cancel when destructive). `onConfirm`
* runs busy — every close but the overlay's own is refused while it is in
* flight — and a throw stays in the dialog as an inline error with Retry, so
* callers wire async mutators without their own loading or error state.
*/
function ConfirmDialog({ open, onOpenChange, title = "Are you sure?", message, confirmLabel = "Confirm", destructive, onConfirm }) {
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Confirm, {
		open,
		onOpenChange: (next) => onOpenChange(next),
		title,
		description: message,
		confirmLabel,
		destructive,
		action: async () => {
			await onConfirm();
		}
	}) });
}
//#endregion
export { ConfirmDialog };
