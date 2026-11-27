"use client";
import { DEFAULT_OVERLAY_UI_MESSAGES, useUiMessages } from "../messages.js";
import { interpolate } from "@kitora/i18n/core";
//#region src/ui/specials/messages.ts
/** The English defaults of the specials' strings. */
const DEFAULT_SPECIALS_MESSAGES = DEFAULT_OVERLAY_UI_MESSAGES;
/** The specials' strings from the provider's merged catalog. */
function useSpecialsMessages() {
	return useUiMessages();
}
/** `{name}` placeholders → values; an unknown placeholder is left as written so a typo is visible, not blank. */
function formatMessage(template, values) {
	return interpolate(template, values);
}
//#endregion
export { DEFAULT_SPECIALS_MESSAGES, formatMessage, useSpecialsMessages };
