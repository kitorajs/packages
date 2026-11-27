"use client";
import { createLanguageRegistry, validateLanguage } from "../core/language.js";
import { BUILTIN_LANGUAGE_CHOICES, BUILTIN_LANGUAGE_LOADERS, KITORA_LANGUAGE, tryCompleteLanguage } from "../core/languages.js";
import { localThemeStorage } from "../dom/index.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/saved-languages.tsx
/** Storage suffix the saved languages persist under (after the store's `storageKey`). */
const SAVED_LANGUAGES_SUFFIX = ":custom-languages";
/**
* Reads saved languages from their JSON. Each entry is completed from Kitora (a language saved before a slot existed
* renders) and validated; an entry that cannot be made valid, or whose id belongs to a built-in or to an earlier entry, is
* left out with a message. Pure: no storage, no React. `builtIns` needs only ids and labels (languages or choices).
*/
function parseSavedLanguages(json, builtIns = BUILTIN_LANGUAGE_CHOICES) {
	if (json === null || json === "") return {
		languages: [],
		problems: []
	};
	let data;
	try {
		data = JSON.parse(json);
	} catch {
		return {
			languages: [],
			problems: ["saved languages: not valid JSON"]
		};
	}
	if (!Array.isArray(data)) return {
		languages: [],
		problems: ["saved languages: expected a list"]
	};
	const taken = new Set(builtIns.map((l) => l.id));
	const languages = [];
	const problems = [];
	data.forEach((entry, index) => {
		const completed = tryCompleteLanguage(entry);
		if (!completed.ok) return void problems.push(`saved language ${index + 1}: ${completed.problems.join("; ")}`);
		if (taken.has(completed.language.id)) return void problems.push(`saved language ${index + 1}: the id "${completed.language.id}" is already taken`);
		taken.add(completed.language.id);
		languages.push(completed.language);
	});
	return {
		languages,
		problems
	};
}
/**
* The problems with saving `language` beside `builtIns` and the other saved languages: its own validation, a built-in's id,
* and a name another saved language already has (the menus would show two the same). Empty when it can be saved.
*/
function savedLanguageProblems(language, builtIns = BUILTIN_LANGUAGE_CHOICES, saved = []) {
	const problems = [...validateLanguage(language)];
	if (builtIns.some((l) => l.id === language.id)) problems.push(`id: "${language.id}" is a built-in language; choose another`);
	const label = language.label.trim().toLowerCase();
	if ([...builtIns, ...saved].some((l) => l.id !== language.id && l.label.trim().toLowerCase() === label)) problems.push(`label: another language is already called "${language.label}"`);
	return problems;
}
const defaultStorage = localThemeStorage();
/** The saved-languages store: read after hydration (so server and first client render agree), written on every change. */
function useSavedLanguages({ storage = defaultStorage, storageKey = "kitora:theme-kit", builtIns } = {}) {
	const key = storageKey + SAVED_LANGUAGES_SUFFIX;
	const storageRef = useRef(storage);
	storageRef.current = storage;
	const taken = builtIns ?? BUILTIN_LANGUAGE_CHOICES;
	const builtInsRef = useRef(taken);
	builtInsRef.current = taken;
	const [state, setState] = useState({
		languages: [],
		problems: []
	});
	const current = useRef(state);
	current.current = state;
	useEffect(() => {
		const load = () => {
			const next = parseSavedLanguages(storageRef.current.get(key), builtInsRef.current);
			if (JSON.stringify(next) !== JSON.stringify(current.current)) setState(next);
		};
		load();
		const onStorage = (event) => event.key === key && load();
		if (typeof window === "undefined") return;
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, [key]);
	/** Writes the list and reads it back: false when storage refused it (quota, blocked site data). */
	const write = useCallback((languages) => {
		const json = JSON.stringify(languages);
		storageRef.current.set(key, json);
		return storageRef.current.get(key) === json;
	}, [key]);
	const save = useCallback((language) => {
		const saved = current.current.languages;
		const problems = savedLanguageProblems(language, builtInsRef.current, saved);
		if (problems.length > 0) return problems;
		const languages = saved.some((l) => l.id === language.id) ? saved.map((l) => l.id === language.id ? language : l) : [...saved, language];
		if (!write(languages)) return ["storage: this browser did not keep it (storage full or blocked); nothing was saved"];
		setState({
			languages,
			problems: []
		});
		return [];
	}, [write]);
	const remove = useCallback((id) => {
		const languages = current.current.languages.filter((l) => l.id !== id);
		write(languages);
		setState({
			languages,
			problems: current.current.problems
		});
	}, [write]);
	const previous = useRef(null);
	const registry = useMemo(() => {
		const next = builtIns ? createLanguageRegistry(builtIns, { defaultId: builtIns[0]?.id }) : createLanguageRegistry([KITORA_LANGUAGE], {
			defaultId: KITORA_LANGUAGE.id,
			loaders: BUILTIN_LANGUAGE_LOADERS
		});
		for (const language of previous.current?.list() ?? []) if (next.has(language.id) && !next.get(language.id)) next.register(language);
		for (const language of state.languages) next.register(language);
		previous.current = next;
		return next;
	}, [builtIns, state.languages]);
	return useMemo(() => ({
		saved: state.languages,
		registry,
		problems: state.problems,
		save,
		remove
	}), [
		state,
		registry,
		save,
		remove
	]);
}
const SavedLanguagesContext = /* @__PURE__ */ createContext(null);
/** Shares one saved-languages store below it (so a customizer in a header edits what the page's provider offers). */
function SavedLanguagesProvider({ value, children }) {
	return /* @__PURE__ */ jsx(SavedLanguagesContext.Provider, {
		value,
		children
	});
}
/** The nearest saved-languages store, or null. */
function useOptionalSavedLanguages() {
	return useContext(SavedLanguagesContext);
}
//#endregion
export { SAVED_LANGUAGES_SUFFIX, SavedLanguagesProvider, parseSavedLanguages, savedLanguageProblems, useOptionalSavedLanguages, useSavedLanguages };
