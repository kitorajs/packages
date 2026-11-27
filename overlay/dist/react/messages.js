import { defineMessages } from "@kitora/i18n/core";
//#region src/react/messages.ts
/** The English fallback for every key; a provider merges its `messages` over this, key by key. */
const DEFAULT_OVERLAY_MESSAGES = {
	confirmTitle: "Discard changes?",
	confirmDescription: "Your unsaved changes will be lost.",
	confirmDiscard: "Discard",
	confirmCancel: "Keep editing",
	close: "Close",
	confirm: "Confirm",
	cancel: "Cancel",
	ok: "OK",
	submit: "OK"
};
/**
* The binding's keys as the shared catalog's `overlay` namespace (the styled layer's
* `OVERLAY_UI_MESSAGES` is the same namespace with its own keys added).
*/
const OVERLAY_MESSAGES = /* @__PURE__ */ defineMessages("overlay", { ...DEFAULT_OVERLAY_MESSAGES });
/** The defaults with a host's partial override on top; an explicit `undefined` keeps the default. */
function resolveMessages(override) {
	const d = DEFAULT_OVERLAY_MESSAGES;
	return {
		confirmTitle: override?.confirmTitle ?? d.confirmTitle,
		confirmDescription: override?.confirmDescription ?? d.confirmDescription,
		confirmDiscard: override?.confirmDiscard ?? d.confirmDiscard,
		confirmCancel: override?.confirmCancel ?? d.confirmCancel,
		close: override?.close ?? d.close,
		confirm: override?.confirm ?? d.confirm,
		cancel: override?.cancel ?? d.cancel,
		ok: override?.ok ?? d.ok,
		submit: override?.submit ?? d.submit
	};
}
//#endregion
export { DEFAULT_OVERLAY_MESSAGES, OVERLAY_MESSAGES, resolveMessages };
