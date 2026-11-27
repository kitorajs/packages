"use client";
import { useMessages } from "../react/messages.js";
import { useMemo } from "react";
import { jsx } from "react/jsx-runtime";
import { EnsureOverlayUi } from "@kitora/overlay";
//#region src/fields/overlay-boundary.tsx
/** Renders `children` under an overlay provider: the app's when there is one, else a local one speaking the form's locale. */
function OverlayBoundary({ children }) {
	const { t } = useMessages();
	const messages = useMemo(() => ({
		confirmTitle: t("dialog.discardTitle"),
		confirmDescription: t("dialog.discardBody"),
		confirmDiscard: t("dialog.discard"),
		confirmCancel: t("dialog.keep"),
		cancel: t("dialog.cancel"),
		confirm: t("dialog.confirm"),
		retry: t("dialog.retry")
	}), [t]);
	return /* @__PURE__ */ jsx(EnsureOverlayUi, {
		messages,
		children
	});
}
//#endregion
export { OverlayBoundary };
