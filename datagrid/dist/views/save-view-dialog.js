"use client";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { AUTOFOCUS_ATTRIBUTE, EnsureOverlayUi, OverlayBody, OverlayFooter, OverlayHeader, PresetOverlay, SpinnerIcon, errorMessage, useOverlay } from "@kitora/overlay";
//#region src/views/save-view-dialog.tsx
/** Shown when `onSave` threw something that is not an `Error`. */
const SAVE_FAILED = "Could not save the view. Try again.";
/**
* Name-a-view dialog on the overlay kit's modal. The body mounts per open, so
* the input starts from `initialName` every time; `onSave` runs busy (no
* close while it is in flight) and a throw stays in the dialog as an inline error.
*/
function SaveViewDialog({ open, onOpenChange, initialName = "", title = "Save view", description = "Give this view a name. You can switch back to it from the views menu.", confirmLabel = "Save view", onSave }) {
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(PresetOverlay, {
		kind: "dialog",
		surface: "center",
		presentation: { size: "sm" },
		open,
		onOpenChange: (next) => onOpenChange(next),
		content: /* @__PURE__ */ jsx(SaveViewBody, {
			initialName,
			title,
			description,
			confirmLabel,
			onSave
		})
	}) });
}
function SaveViewBody({ initialName, title, description, confirmLabel, onSave }) {
	const ctl = useOverlay();
	const [name, setName] = React.useState(initialName);
	const [failed, setFailed] = React.useState(false);
	const errorId = React.useId();
	const trimmed = name.trim();
	const submit = () => {
		if (!trimmed || ctl.busy) return;
		setFailed(false);
		ctl.run(async () => onSave(trimmed)).then(() => ctl.resolve(trimmed), () => setFailed(true));
	};
	const showError = failed && !ctl.busy;
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			title,
			description
		}),
		/* @__PURE__ */ jsxs(OverlayBody, {
			className: "flex flex-col gap-2",
			children: [/* @__PURE__ */ jsx(Input, {
				value: name,
				onChange: (e) => setName(e.target.value),
				placeholder: "View name…",
				"aria-label": "View name",
				"aria-describedby": showError ? errorId : void 0,
				disabled: ctl.busy,
				className: "h-7",
				[AUTOFOCUS_ATTRIBUTE]: "",
				onKeyDown: (e) => {
					if (e.key === "Enter") {
						e.preventDefault();
						submit();
					}
				}
			}), showError ? /* @__PURE__ */ jsx("p", {
				id: errorId,
				role: "alert",
				className: "rounded-md bg-destructive/10 px-2 py-1.5 text-xs text-destructive",
				children: errorMessage(ctl.error, SAVE_FAILED)
			}) : null]
		}),
		/* @__PURE__ */ jsxs(OverlayFooter, { children: [/* @__PURE__ */ jsx(Button, {
			size: "sm",
			variant: "outline",
			onClick: () => void ctl.close("close-button"),
			disabled: ctl.busy,
			children: "Cancel"
		}), /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			onClick: submit,
			disabled: ctl.busy || !trimmed,
			children: [ctl.busy ? /* @__PURE__ */ jsx(SpinnerIcon, {}) : null, ctl.busy ? "Saving…" : confirmLabel]
		})] })
	] });
}
//#endregion
export { SaveViewDialog };
