"use client";
import { DEFAULT_OVERLAY_MESSAGES, resolveMessages } from "../react/messages.js";
import { createContext, useContext } from "react";
import { defineMessages } from "@kitora/i18n/core";
//#region src/ui/messages.ts
/** The English defaults of `OverlayUiMessages`. */
const DEFAULT_OVERLAY_UI_MESSAGES = {
	typeToConfirm: "Type {text} to confirm",
	retry: "Retry",
	actionFailed: "Something went wrong. Try again.",
	resize: "Resize",
	previous: "Previous",
	next: "Next",
	counter: "{index} / {count}",
	lightbox: "Media viewer",
	thumbnails: "All items",
	commandPalette: "Command palette",
	searchCommands: "Type a command or search…",
	noCommands: "No matching commands.",
	resizePanel: "Resize panel",
	done: "Done"
};
/** The whole overlay catalog with `override`'s keys over the English defaults, for one partial object covering both layers. */
function resolveUiMessages(override) {
	const d = DEFAULT_OVERLAY_UI_MESSAGES;
	return {
		...resolveMessages(override),
		typeToConfirm: override?.typeToConfirm ?? d.typeToConfirm,
		retry: override?.retry ?? d.retry,
		actionFailed: override?.actionFailed ?? d.actionFailed,
		resize: override?.resize ?? d.resize,
		previous: override?.previous ?? d.previous,
		next: override?.next ?? d.next,
		counter: override?.counter ?? d.counter,
		lightbox: override?.lightbox ?? d.lightbox,
		thumbnails: override?.thumbnails ?? d.thumbnails,
		commandPalette: override?.commandPalette ?? d.commandPalette,
		searchCommands: override?.searchCommands ?? d.searchCommands,
		noCommands: override?.noCommands ?? d.noCommands,
		resizePanel: override?.resizePanel ?? d.resizePanel,
		done: override?.done ?? d.done
	};
}
const DEFAULT_ALL = {
	...DEFAULT_OVERLAY_MESSAGES,
	...DEFAULT_OVERLAY_UI_MESSAGES
};
/** Every overlay key (binding + presets) as the shared catalog's `overlay` namespace. */
const OVERLAY_UI_MESSAGES = /* @__PURE__ */ defineMessages("overlay", { ...DEFAULT_ALL });
/** The resolved strings the ui surfaces draw; `OverlayUiProvider` fills it, a surface of your own reads it with {@link useUiMessages}. */
const UiMessagesContext = /* @__PURE__ */ createContext(DEFAULT_ALL);
/** The overlay kit's strings (Close, Cancel, OK, …) in the provider's locale. */
function useUiMessages() {
	return useContext(UiMessagesContext);
}
//#endregion
export { DEFAULT_OVERLAY_UI_MESSAGES, OVERLAY_UI_MESSAGES, UiMessagesContext, resolveUiMessages, useUiMessages };
