"use client";
import { CHANGE_KINDS } from "../core/vocabulary.js";
import { announceResultsMiddleware, createAnnouncer } from "../dom/announce.js";
import { useKeyboard } from "./provider.js";
import { useKeyboardValue } from "./hooks.js";
import { useLiveAnnouncerContext } from "./announcer.js";
import { useCallback, useEffect, useRef } from "react";
//#region src/react/a11y.ts
const SETTINGS_KINDS = CHANGE_KINDS.filter((kind) => kind === "settings");
/** The single-character switch (K129): whether character shortcuts are on, and a setter. */
function useCharacterKeys() {
	const keyboard = useKeyboard();
	return [useKeyboardValue((engine) => engine.characterKeys(), SETTINGS_KINDS), useCallback((next) => keyboard.setCharacterKeys(next), [keyboard])];
}
/** Speaks every command result through the shared live region while mounted (K133). */
function useAnnounceResults(options = {}) {
	const keyboard = useKeyboard();
	const latest = useRef(options);
	latest.current = options;
	useEffect(() => {
		const announcer = createAnnouncer();
		const middleware = announceResultsMiddleware(keyboard, announcer, { message: (result, title, invokedBy) => {
			const { message } = latest.current;
			return message ? message(result, title, invokedBy) : null;
		} });
		const fallback = announceResultsMiddleware(keyboard, announcer);
		const remove = keyboard.use({
			name: middleware.name,
			run(invocation, next) {
				const { invokedBy } = latest.current;
				if (invokedBy && !invokedBy.includes(invocation.invokedBy)) return next();
				return (latest.current.message ? middleware : fallback).run(invocation, next);
			}
		});
		return () => {
			remove();
			announcer.release();
		};
	}, [keyboard]);
}
/**
* A function that speaks text through the shared live region (K133), for
* results that are not command runs. Inside a `<LiveAnnouncer>` it speaks
* through that provider (same regions, and the provider's `last` updates);
* outside one it takes its own handle on the shared regions while mounted.
*/
function useAnnounce() {
	const provided = useLiveAnnouncerContext();
	const announcer = useRef(null);
	useEffect(() => {
		if (provided) return;
		const created = createAnnouncer();
		announcer.current = created;
		return () => {
			created.release();
			announcer.current = null;
		};
	}, [provided]);
	const providedAnnounce = provided?.announce;
	return useCallback((text, politeness) => {
		if (providedAnnounce) providedAnnounce(text, politeness);
		else announcer.current?.announce(text, politeness === void 0 ? {} : { politeness });
	}, [providedAnnounce]);
}
//#endregion
export { useAnnounce, useAnnounceResults, useCharacterKeys };
