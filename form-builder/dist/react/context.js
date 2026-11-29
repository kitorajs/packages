"use client";
import { EMPTY_DOC, randomId } from "../core/types.js";
import { findItem } from "../core/tree.js";
import { DEFAULT_PALETTE } from "../core/catalog.js";
import { fromFormDef, toFormDef } from "../core/convert.js";
import { findProblems } from "../core/problems.js";
import { builderReducer, initialState } from "../core/state.js";
import { JSON_CODEC } from "../core/adapters.js";
import { EN_TRANSLATOR, MESSAGE_BUNDLES, catalogRegistry, createTranslator } from "@kitora/form/core";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { defaultWidgets } from "@kitora/form/auto";
import { jsx } from "react/jsx-runtime";
//#region src/react/context.tsx
/** The built-in words for a builder language: its own, else the shipped bundle for its tag, else English. */
function messagesFor(entry) {
	if (entry === void 0) return EN_TRANSLATOR;
	if (entry.messages) return entry.messages;
	const bundle = MESSAGE_BUNDLES[entry.locale];
	return bundle ? createTranslator(bundle) : EN_TRANSLATOR;
}
/** The reducer's state with the host's controlled values laid over it. */
function overlay(s, c) {
	const present = c.doc !== void 0 && c.doc !== s.history.present ? c.doc : null;
	return {
		history: present === null ? s.history : {
			...s.history,
			present,
			mergeKey: null
		},
		selectedId: c.selectedId === void 0 ? s.selectedId : c.selectedId,
		mode: c.mode ?? s.mode
	};
}
/** Calls `fn(value)` after `value` changes (not on mount). */
function useOnChange(value, fn) {
	const latest = useRef(fn);
	latest.current = fn;
	const prev = useRef(value);
	useEffect(() => {
		if (Object.is(prev.current, value)) return;
		prev.current = value;
		latest.current?.(value);
	}, [value]);
}
/** Run a builder: state, dispatch and everything derived from the current document. */
function useFormBuilder(options = {}) {
	const palette = options.palette ?? DEFAULT_PALETTE;
	const newId = options.newId ?? randomId;
	const widgets = options.widgets ?? defaultWidgets;
	const codec = options.codec ?? JSON_CODEC;
	const registry = useMemo(() => options.registry ?? catalogRegistry(), [options.registry]);
	const importOptions = useMemo(() => ({
		registry,
		widgetTypes: widgets.types()
	}), [registry, widgets]);
	const config = useMemo(() => ({
		palette,
		newId
	}), [palette, newId]);
	const controlled = useRef({
		doc: void 0,
		selectedId: void 0,
		mode: void 0
	});
	controlled.current = {
		doc: options.doc,
		selectedId: options.selectedId,
		mode: options.mode
	};
	const reducer = useCallback((s, a) => builderReducer(config, overlay(s, controlled.current), a), [config]);
	const [inner, dispatch] = useReducer(reducer, null, () => {
		const start = initialState(options.doc ?? (options.defaultDef ? fromFormDef(options.defaultDef, newId) : options.defaultDoc ?? EMPTY_DOC));
		return {
			...start,
			selectedId: options.defaultSelectedId ?? null,
			mode: options.defaultMode ?? start.mode
		};
	});
	const state = overlay(inner, controlled.current);
	const doc = state.history.present;
	const def = useMemo(() => toFormDef(doc), [doc]);
	const problems = useMemo(() => findProblems(doc), [doc]);
	const selected = state.selectedId === null ? null : findItem(doc, state.selectedId)?.item ?? null;
	const translations = options.translations;
	const [ownLocale, setOwnLocale] = useState(options.defaultPreviewLocale);
	const wanted = options.previewLocale ?? ownLocale;
	const entry = translations?.locales.find((l) => l.locale === wanted) ?? translations?.locales[0];
	const previewLocale = entry?.locale ?? "en";
	const previewMessages = useMemo(() => messagesFor(entry), [entry]);
	const onLocale = useRef(options.onPreviewLocaleChange);
	onLocale.current = options.onPreviewLocaleChange;
	const setPreviewLocale = useCallback((locale) => {
		setOwnLocale(locale);
		onLocale.current?.(locale);
	}, []);
	useOnChange(inner.history.present, options.onChange);
	useOnChange(inner.selectedId, options.onSelectedIdChange);
	useOnChange(inner.mode, options.onModeChange);
	return {
		state,
		dispatch,
		doc,
		def,
		selected,
		problems,
		canUndo: state.history.past.length > 0,
		canRedo: state.history.future.length > 0,
		palette,
		widgets,
		registry,
		codec,
		importOptions,
		newId,
		translations,
		previewLocale,
		previewMessages,
		setPreviewLocale
	};
}
const BuilderContext = /* @__PURE__ */ createContext(null);
/** Puts a builder in context for the pieces below. Pass `builder` from `useFormBuilder`, or `options` to make one here. */
function FormBuilderProvider({ builder, children, ...options }) {
	if (builder) return /* @__PURE__ */ jsx(BuilderContext.Provider, {
		value: builder,
		children
	});
	return /* @__PURE__ */ jsx(OwnBuilder, {
		options,
		children
	});
}
function OwnBuilder({ options, children }) {
	const builder = useFormBuilder(options);
	return /* @__PURE__ */ jsx(BuilderContext.Provider, {
		value: builder,
		children
	});
}
/** The builder in context; throws outside `FormBuilderProvider` / `FormBuilder`. */
function useBuilder() {
	const ctx = useContext(BuilderContext);
	if (!ctx) throw new Error("form-builder: this piece must render inside <FormBuilderProvider> or <FormBuilder>.");
	return ctx;
}
//#endregion
export { FormBuilderProvider, useBuilder, useFormBuilder };
