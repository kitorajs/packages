"use client";
import { useGuardConfirmView, useOverlayMessages } from "../react/context.js";
import { defineOverlay } from "./definition.js";
import { DefaultAlertView, DefaultChooseView, DefaultPromptView, useOverlayViews } from "./views.js";
import { jsx } from "react/jsx-runtime";
//#region src/imperative/sugar.tsx
const ACCEPT_ANY = () => null;
/** The `confirm` sugar as a definition: an `alertdialog` whose dismissal answers false. */
const confirmDefinition = defineOverlay({
	name: "overlay-confirm",
	kind: "alertdialog",
	render: (spec, ctl) => /* @__PURE__ */ jsx(ConfirmBody, {
		spec,
		onAnswer: (yes) => yes ? ctl.resolve(true) : void ctl.close()
	})
});
function ConfirmBody({ spec, onAnswer }) {
	const { confirm } = useOverlayViews();
	const ConfirmView = useGuardConfirmView();
	const View = confirm ?? ConfirmView;
	const m = useOverlayMessages();
	return /* @__PURE__ */ jsx(View, {
		title: spec.title,
		description: spec.description ?? "",
		confirmLabel: spec.confirmLabel ?? m.confirm,
		cancelLabel: spec.cancelLabel ?? m.cancel,
		destructive: spec.destructive ?? false,
		onConfirm: () => onAnswer(true),
		onCancel: () => onAnswer(false)
	});
}
/** The `alert` sugar as a definition: an `alertdialog` with one acknowledge action. */
const alertDefinition = defineOverlay({
	name: "overlay-alert",
	kind: "alertdialog",
	render: (spec, ctl) => /* @__PURE__ */ jsx(AlertBody, {
		spec,
		onOk: () => ctl.resolve(void 0)
	})
});
function AlertBody({ spec, onOk }) {
	const View = useOverlayViews().alert ?? DefaultAlertView;
	const m = useOverlayMessages();
	return /* @__PURE__ */ jsx(View, {
		title: spec.title,
		description: spec.description ?? "",
		okLabel: spec.okLabel ?? m.ok,
		onOk
	});
}
/** The `prompt` sugar as a definition: a `dialog` with one text input. */
const promptDefinition = defineOverlay({
	name: "overlay-prompt",
	kind: "dialog",
	render: (spec, ctl) => /* @__PURE__ */ jsx(PromptBody, {
		spec,
		onSubmit: (value) => ctl.resolve(value),
		onCancel: () => void ctl.close()
	})
});
function PromptBody({ spec, onSubmit, onCancel }) {
	const View = useOverlayViews().prompt ?? DefaultPromptView;
	const m = useOverlayMessages();
	return /* @__PURE__ */ jsx(View, {
		title: spec.title,
		description: spec.description ?? "",
		label: spec.label ?? spec.title,
		defaultValue: spec.defaultValue ?? "",
		placeholder: spec.placeholder ?? "",
		submitLabel: spec.submitLabel ?? m.submit,
		cancelLabel: spec.cancelLabel ?? m.cancel,
		validate: spec.validate ?? ACCEPT_ANY,
		onSubmit,
		onCancel
	});
}
/** Keys are widened to `string` here; `choose<K>` maps the answer back to one of ITS options, so `K` is never asserted. */
const chooseDefinition = defineOverlay({
	name: "overlay-choose",
	kind: "alertdialog",
	render: (spec, ctl) => /* @__PURE__ */ jsx(ChooseBody, {
		spec,
		onChoose: (key) => ctl.resolve(key),
		onCancel: () => void ctl.close()
	})
});
function ChooseBody({ spec, onChoose, onCancel }) {
	const View = useOverlayViews().choose ?? DefaultChooseView;
	const m = useOverlayMessages();
	return /* @__PURE__ */ jsx(View, {
		title: spec.title,
		description: spec.description ?? "",
		options: spec.options,
		cancelLabel: spec.cancelLabel ?? m.cancel,
		onChoose,
		onCancel
	});
}
//#endregion
export { alertDefinition, chooseDefinition, confirmDefinition, promptDefinition };
