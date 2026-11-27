"use client";
import { useOverlay } from "../react/controller.js";
import { AUTOFOCUS_ATTRIBUTE } from "./autofocus.js";
import { useUiMessages } from "./messages.js";
import { OverlayBody, OverlayFooter, OverlayHeader, SpinnerIcon } from "./parts.js";
import { PresetOverlay } from "./preset.js";
import { useResolvedSurface } from "./responsive.js";
import { useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
//#region src/ui/confirm.tsx
const autofocus = { [AUTOFOCUS_ATTRIBUTE]: "" };
/** The message of whatever an action threw, or the catalog fallback. */
function errorMessage(error, fallback) {
	return error instanceof Error && error.message ? error.message : fallback;
}
/**
* The confirm model every confirm surface runs on (the modal `ConfirmBody`, the anchored `PopconfirmBody`): the typed-text gate (O4), the
* async `action` through the controller's `run` (busy refuses every close but `programmatic`, a throw keeps the surface open with an inline
* error and a retry label, only success resolves `true`), and the ids the fields and the action button share. One model, so the two
* surfaces cannot drift apart; only their chrome differs.
*/
function useConfirmModel({ action, requireText }) {
	const ctl = useOverlay();
	const [typed, setTyped] = useState("");
	const [failed, setFailed] = useState(false);
	const inputId = useId();
	const errorId = useId();
	const textOk = requireText === void 0 || typed === requireText;
	const confirm = () => {
		if (!action) {
			ctl.resolve(true);
			return;
		}
		setFailed(false);
		ctl.run(action).then(() => ctl.resolve(true), () => setFailed(true));
	};
	return {
		ctl,
		typed,
		setTyped,
		textOk,
		confirm,
		showError: failed && !ctl.busy,
		inputId,
		errorId,
		requireText
	};
}
/** The typed-text field (when `requireText`) and the inline error (after a failed `action`); nothing when neither applies. */
function ConfirmFields({ model }) {
	const messages = useUiMessages();
	const { ctl, requireText } = model;
	return /* @__PURE__ */ jsxs(Fragment, { children: [requireText !== void 0 ? /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ jsx("label", {
			htmlFor: model.inputId,
			className: "text-xs text-muted-foreground",
			children: messages.typeToConfirm.replace("{text}", requireText)
		}), /* @__PURE__ */ jsx(Input, {
			id: model.inputId,
			value: model.typed,
			onChange: (e) => model.setTyped(e.currentTarget.value),
			autoComplete: "off",
			spellCheck: false,
			disabled: ctl.busy,
			className: "h-7 font-mono text-xs",
			"data-overlay-confirm-text": "",
			...autofocus
		})]
	}) : null, model.showError ? /* @__PURE__ */ jsx("p", {
		id: model.errorId,
		role: "alert",
		className: "rounded-md bg-destructive/10 px-2 py-1.5 text-xs text-destructive",
		"data-overlay-confirm-error": "",
		children: errorMessage(ctl.error, messages.actionFailed)
	}) : null] });
}
/** Cancel (closes with `close-button`) and the action (destructive tone when asked; a spinner while busy; "Retry" after a failure). */
function ConfirmButtons({ model, destructive, confirmLabel, cancelLabel, focus }) {
	const messages = useUiMessages();
	const { ctl } = model;
	const focusable = model.requireText === void 0;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "outline",
		disabled: ctl.busy,
		onClick: () => void ctl.close("close-button"),
		"data-overlay-confirm-cancel": "",
		...focusable && focus === "cancel" ? autofocus : {},
		children: cancelLabel ?? messages.cancel
	}), /* @__PURE__ */ jsxs(Button, {
		size: "sm",
		variant: destructive ? "destructive" : "default",
		disabled: ctl.busy || !model.textOk,
		"aria-describedby": model.showError ? model.errorId : void 0,
		onClick: model.confirm,
		"data-overlay-confirm-action": "",
		...focusable && focus === "action" ? autofocus : {},
		children: [ctl.busy ? /* @__PURE__ */ jsx(SpinnerIcon, {}) : null, model.showError ? messages.retry : confirmLabel ?? messages.confirm]
	})] });
}
/** The body of a Confirm entry; resolves `true` (after `action` succeeds) or closes with `close-button`. */
function ConfirmBody({ title, description, destructive = false, confirmLabel, cancelLabel, action, requireText }) {
	const model = useConfirmModel({
		action,
		requireText
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			title,
			description,
			closeButton: false
		}),
		requireText !== void 0 || model.showError ? /* @__PURE__ */ jsx(OverlayBody, {
			className: "flex flex-col gap-2",
			children: /* @__PURE__ */ jsx(ConfirmFields, { model })
		}) : null,
		/* @__PURE__ */ jsx(OverlayFooter, { children: /* @__PURE__ */ jsx(ConfirmButtons, {
			model,
			destructive,
			confirmLabel,
			cancelLabel,
			focus: destructive ? "cancel" : "action"
		}) })
	] });
}
/** A preset confirm dialog (`alertdialog`) that resolves `true` once the user confirms and any `action` succeeds. */
function Confirm({ surface: spec = "center", onConfirm, onResult, title, description, destructive, confirmLabel, cancelLabel, action, requireText, ...preset }) {
	const surface = useResolvedSurface(spec);
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "alertdialog",
		surface,
		presentation: { size: "sm" },
		onResult: (result) => {
			if (result.status === "resolved" && result.value) onConfirm?.();
			onResult?.(result);
		},
		content: /* @__PURE__ */ jsx(ConfirmBody, {
			title,
			description,
			destructive,
			confirmLabel,
			cancelLabel,
			action,
			requireText
		})
	});
}
/** The button tones a `Choose` option can take. */
const CHOICE_TONES = [
	"default",
	"outline",
	"destructive"
];
/** The body of a Choose entry: the heading, a cancel button and one button per option; resolves with the picked `value`. */
function ChooseBody({ title, description, options, cancelLabel, focus }) {
	const ctl = useOverlay();
	const messages = useUiMessages();
	const focused = focus ?? options.find((o) => o.tone !== "destructive")?.value;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(OverlayHeader, {
		title,
		description,
		closeButton: false
	}), /* @__PURE__ */ jsxs(OverlayFooter, { children: [cancelLabel === null ? null : /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "ghost",
		className: "me-auto",
		onClick: () => void ctl.close("close-button"),
		"data-overlay-choose-cancel": "",
		children: cancelLabel ?? messages.cancel
	}), options.map((o) => /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: o.tone ?? "outline",
		onClick: () => ctl.resolve(o.value),
		"data-overlay-choice": o.value,
		...o.value === focused ? autofocus : {},
		children: o.label
	}, o.value))] })] });
}
/** A preset dialog (`alertdialog`) that asks one question with several answers and resolves with the chosen value (O5). */
function Choose({ surface: spec = "center", onChoose, onResult, title, description, options, cancelLabel, focus, ...preset }) {
	const surface = useResolvedSurface(spec);
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "alertdialog",
		surface,
		presentation: { size: "sm" },
		onResult: (result) => {
			if (result.status === "resolved") onChoose?.(result.value);
			onResult?.(result);
		},
		content: /* @__PURE__ */ jsx(ChooseBody, {
			title,
			description,
			options,
			cancelLabel,
			focus
		})
	});
}
/**
* The styled "Discard changes?" a dirty guard asks for (`OverlayProvider
* confirmView`; `OverlayUiProvider` wires it). The runtime renders it inside an
* `alertdialog` child entry, so it gets ModalRoot's chrome like any Confirm.
*/
function ConfirmView({ title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(OverlayHeader, {
		title,
		description,
		closeButton: false
	}), /* @__PURE__ */ jsxs(OverlayFooter, { children: [/* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "outline",
		onClick: onCancel,
		"data-overlay-confirm-cancel": "",
		...destructive ? autofocus : {},
		children: cancelLabel
	}), /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: destructive ? "destructive" : "default",
		onClick: onConfirm,
		"data-overlay-confirm-action": "",
		...destructive ? {} : autofocus,
		children: confirmLabel
	})] })] });
}
//#endregion
export { CHOICE_TONES, Choose, ChooseBody, Confirm, ConfirmBody, ConfirmButtons, ConfirmFields, ConfirmView, errorMessage, useConfirmModel };
