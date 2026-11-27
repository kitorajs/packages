"use client";
import { contrastLevel, wcag2 } from "../core/contrast.js";
import { DEFAULT_THEME_CONFIG, brandFrom, buildTheme } from "../core/theme.js";
import { DEFAULT_EXPORTERS, toCss } from "../core/export.js";
import { flipDirection } from "../core/direction.js";
import { builtinLanguageRegistry } from "../core/languages.js";
import { layoutFor } from "../core/layout.js";
import { LANGUAGE_ATTRIBUTE, LANGUAGE_BOOT_STYLE_ID, LANGUAGE_CSS_SUFFIX, LANGUAGE_STYLE_ID, applyLanguageToElement, languageCss, languageCssRecord } from "../dom/language.js";
import { applyDirection, applyThemeToElement, browserExportActions, classSchemeSource, isThemeMode, localThemeStorage, mediaSchemeSource, observeDirection, readDirection } from "../dom/index.js";
import { SAVED_LANGUAGES_SUFFIX, SavedLanguagesProvider, parseSavedLanguages, savedLanguageProblems, useOptionalSavedLanguages, useSavedLanguages } from "./saved-languages.js";
import { createContext, startTransition, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DirectionProvider as DirectionProvider$1, PortalContainerProvider, PortalHost } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/index.tsx
/** One value that is controlled when `value` is given and owned here otherwise. */
function useControllable(value, defaultValue, onChange) {
	const [own, setOwn] = useState(defaultValue);
	const controlled = value !== void 0;
	return [controlled ? value : own, useCallback((next) => {
		if (!controlled) setOwn(next);
		onChange?.(next);
	}, [controlled, onChange])];
}
const defaultSource = mediaSchemeSource();
/** The OS scheme from a source, live. Renders `light` on the server and on the first client pass. */
function useSystemScheme(source = defaultSource) {
	return useSyncExternalStore(source.subscribe, source.get, () => "light");
}
const documentSchemeSource = classSchemeSource();
/**
* The scheme the document shows (the `dark` class on `<html>`), live, whoever set it. For a widget
* that must match the page without sitting under a ThemeProvider. `light` on the server and while
* hydrating; a client-side mount reads the live class at once, so there is no light flash.
*/
function useDocumentScheme(source = documentSchemeSource) {
	return useSyncExternalStore(source.subscribe, source.get, () => "light");
}
/** A mode resolved to the scheme it shows. */
function resolveScheme(mode, system) {
	return mode === "system" ? system : mode;
}
/** Escapes a value for a double-quoted CSS attribute selector. */
const attrValue = (v) => v.replace(/["\\]/g, "\\$&");
/** The scoped stylesheet a {@link ThemeScope} installs: light on the scope, dark under any `.dark`, or one pinned scheme. */
function scopedCss(theme, selector, scheme) {
	if (scheme) return toCss(theme, {
		light: selector,
		dark: selector
	}, scheme);
	return toCss(theme, {
		light: selector,
		dark: `.dark ${selector}, ${selector}.dark`
	});
}
const PAINT = {
	background: "var(--background)",
	color: "var(--foreground)"
};
/**
* A subtree with its own theme. Tokens are CSS variables, so everything inside, any kit, re-colours with
* no prop drilling. A pinned `dark` adds the `dark` class so `dark:` utilities match too, and a pinned
* `light` adds the `light` class, which src/styles.css's `dark:` variant excludes, so a light subtree
* inside a dark page stops matching `dark:` utilities. Limit (from styles.css): a `.dark` nested inside
* that `.light` does not switch `dark:` back on.
*/
function ThemeScope({ theme, scheme, density, paint = true, className, style, children }) {
	const id = useId();
	const selector = `[data-theme-scope="${attrValue(id)}"]`;
	const css = theme ? scopedCss(density ? buildTheme({
		...theme.config,
		density
	}, theme.overrides) : theme, selector, scheme) : null;
	const classes = [scheme === "dark" ? "dark" : scheme === "light" ? "light" : null, className].filter(Boolean).join(" ") || void 0;
	const scopeDensity = density ?? theme?.config.density;
	const attributes = {
		"data-theme-scope": id,
		...scheme ? {
			"data-theme": scheme,
			class: scheme,
			style: `color-scheme: ${scheme}`
		} : {},
		...scopeDensity ? { "data-density": scopeDensity } : {}
	};
	return /* @__PURE__ */ jsx(PortalContainerProvider, {
		attributes,
		children: /* @__PURE__ */ jsxs("div", {
			"data-theme-scope": id,
			"data-theme": scheme,
			"data-density": density ?? theme?.config.density,
			className: classes,
			style: paint ? {
				...PAINT,
				colorScheme: scheme,
				...style
			} : {
				colorScheme: scheme,
				...style
			},
			children: [css ? /* @__PURE__ */ jsx("style", { children: css }) : null, children]
		})
	});
}
const LanguageContext = /* @__PURE__ */ createContext(null);
/** The nearest language provider's state, or `null` outside one. */
function useOptionalLanguage() {
	return useContext(LanguageContext);
}
/** The nearest language provider's state; throws outside one (a silent default would hide a wiring bug). */
function useLanguage() {
	const value = useContext(LanguageContext);
	if (!value) throw new Error("useLanguage() needs a <LanguageProvider> or <ThemeProvider> above it");
	return value;
}
/**
* The layout preset of the active language (`layoutFor(language)`): read it to pick the windows kit's chrome and toolbar
* placement, the shell's header placement and the sidebar's surface and active row. Throws outside a provider, like
* {@link useLanguage}.
*/
function useLayout() {
	return layoutFor(useLanguage().language);
}
/** Storage suffix a language choice persists under (after the provider's `storageKey`). */
const LANGUAGE_SUFFIX = ":language";
/** The {@link LanguageOptions.linkedLanguages} of the nearest provider that set them. */
const LinkedLanguagesContext = /* @__PURE__ */ createContext([]);
/** The linked language ids in effect: the provider's own, else the ones it sits in. */
function useLinkedLanguages(own) {
	const inherited = useContext(LinkedLanguagesContext);
	return own ?? inherited;
}
/** Built once; never registered on here (an app that adds languages passes its own registry); it loads built-ins as they are picked. */
const builtinLanguages = builtinLanguageRegistry();
/**
* The language state both providers run: controlled or not, the uncontrolled choice persisted through
* `storage` and read back after hydration (the server cannot see it, so the first pass is the default
* and never mismatches). `ready` turns true once the stored choice has been read (and, the first time, its
* data loaded), so the provider does not write the default onto <html> for one frame over what the boot
* script already set.
* A language offered through a loader loads when it is chosen; until its data is in, the provider keeps the
* language it showed before (the registry's default on the first pass), so a pick never flashes another look.
* `css` is the active language's stylesheet only (one language is about 110 kB of CSS; all seven built-ins
* were 790 kB in every server-rendered page): another language's comes when it is picked. Once the choice has
* settled, a provider on the page's root (`root`) keeps a copy in `storage` for {@link languageBootScript}, which installs it
* before the next page's first paint (none for a language the page links, `linked`), and removes the copy the boot script
* installed for this page, since its own is now in.
* A scoped provider does neither: the boot script and its copy belong to the page's language.
*/
function useLanguageState(options, storage, storageKey, root, linked) {
	const registry = options.languages ?? builtinLanguages;
	const key = storageKey + LANGUAGE_SUFFIX;
	const { onLanguageChange } = options;
	const onChange = useCallback((id) => (storage?.set(key, id), onLanguageChange?.(id)), [
		storage,
		key,
		onLanguageChange
	]);
	const [id, setLanguage] = useControllable(options.language, options.defaultLanguage ?? registry.fallback().id, onChange);
	const languages = useSyncExternalStore(registry.subscribe, registry.list, registry.list);
	const choices = useSyncExternalStore(registry.subscribe, registry.choices, registry.choices);
	const [restoredFrom, setRestoredFrom] = useState(null);
	const pending = useRef(null);
	useEffect(() => {
		if (!storage || restoredFrom?.storage === storage && restoredFrom.key === key) return;
		const from = {
			storage,
			key
		};
		const stored = storage.get(key);
		if (options.language !== void 0 || stored === null || stored === id || !registry.has(stored)) {
			setRestoredFrom(from);
			if (options.language === void 0 && stored !== null && stored !== id) pending.current = stored;
			return;
		}
		startTransition(() => {
			setRestoredFrom(from);
			setLanguage(stored);
		});
	}, [
		storage,
		key,
		restoredFrom,
		options.language,
		registry,
		id,
		setLanguage
	]);
	useEffect(() => {
		const waiting = pending.current;
		if (waiting === null || options.language !== void 0 || !registry.has(waiting)) return;
		pending.current = null;
		startTransition(() => setLanguage(waiting));
	}, [
		registry,
		choices,
		options.language,
		setLanguage
	]);
	const choose = useCallback((next) => {
		pending.current = null;
		setLanguage(next);
	}, [setLanguage]);
	const loaded = registry.get(id);
	const loading = loaded === void 0 && registry.has(id);
	const [shown, setShown] = useState(() => loaded ?? registry.resolve(id));
	const language = loaded ?? (loading ? shown : registry.resolve(id));
	if (language !== shown) setShown(language);
	useEffect(() => {
		if (!loading) return;
		registry.load(id).catch((error) => console.error(error));
	}, [
		registry,
		id,
		loading
	]);
	const css = useMemo(() => languageCss([language]), [language]);
	const restored = storage === null || restoredFrom !== null;
	const [settledOnce, setSettledOnce] = useState(false);
	if (!settledOnce && restored && !loading) setSettledOnce(true);
	const ready = restored && (settledOnce || !loading);
	useEffect(() => {
		if (!root || !ready || loading || pending.current !== null) return;
		if (!linked.includes(language.id)) storage?.set(key + LANGUAGE_CSS_SUFFIX, languageCssRecord(language.id, css));
		if (typeof document !== "undefined") document.getElementById(LANGUAGE_BOOT_STYLE_ID)?.remove();
	}, [
		root,
		ready,
		loading,
		storage,
		key,
		language.id,
		css,
		linked
	]);
	return {
		language,
		setLanguage: choose,
		languages,
		choices,
		loadLanguage: registry.load,
		ready,
		css
	};
}
/** The active language's stylesheet, inline so it is in the server HTML (no flash before hydration); none when the page links it. */
function LanguageStyles({ css, linked }) {
	return linked ? null : /* @__PURE__ */ jsx("style", {
		id: LANGUAGE_STYLE_ID,
		children: css
	});
}
/** The scheme classes a scope's `className` carries (`dark`, `light`): what its tokens key on besides `data-language`. */
function schemeClasses(className) {
	const found = (className ?? "").split(/\s+/).filter((token) => token === "dark" || token === "light");
	return found.length > 0 ? found.join(" ") : void 0;
}
/** What a fixed popup that leaves a language scope (a dialog in the body) wears so the scope's variables resolve on it. */
function languageAttributes(id, className) {
	const scheme = schemeClasses(className);
	return scheme ? {
		[LANGUAGE_ATTRIBUTE]: id,
		class: scheme
	} : { [LANGUAGE_ATTRIBUTE]: id };
}
/**
* A design language for an app whose light/dark switch lives elsewhere (its own toggle, next-themes).
* {@link ThemeProvider} takes the same props when it owns the scheme too. Switching only changes
* `data-language`; every primitive re-reads its slot variables through CSS, so nothing re-renders.
*/
function LanguageProvider({ target = "root", storage = defaultStorage, storageKey = DEFAULT_STORAGE_KEY, className, children, ...options }) {
	const linked = useLinkedLanguages(options.linkedLanguages);
	const { ready, css, language, setLanguage, languages, choices, loadLanguage } = useLanguageState(options, storage, storageKey, target === "root", linked);
	const id = language.id;
	useEffect(() => {
		if (target !== "root" || !ready || typeof document === "undefined") return;
		return applyLanguageToElement(document.documentElement, id);
	}, [
		target,
		ready,
		id
	]);
	const context = useMemo(() => ({
		language,
		setLanguage,
		languages,
		choices,
		loadLanguage
	}), [
		language,
		setLanguage,
		languages,
		choices,
		loadLanguage
	]);
	return /* @__PURE__ */ jsx(LanguageContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsxs(LinkedLanguagesContext.Provider, {
			value: linked,
			children: [/* @__PURE__ */ jsx(LanguageStyles, {
				css,
				linked: linked.includes(id)
			}), target === "scope" ? /* @__PURE__ */ jsx("div", {
				[LANGUAGE_ATTRIBUTE]: id,
				className,
				children: /* @__PURE__ */ jsx(PortalHost, {
					attributes: languageAttributes(id, className),
					children
				})
			}) : children]
		})
	});
}
/**
* A subtree in another language, beside the page's own (a side-by-side comparison, a preview). In the
* provider's active language it reuses the provider's stylesheet; alone, or in any other language, it
* installs its own. Anchored popups opened inside the scope (menus, popovers, tooltips, preview cards, selects,
* comboboxes, anchored toasts) portal into a host element at the end of the scope, so they keep its language (variables and
* slots) with no `container` prop on any of them. Fixed popups (dialogs, alert dialogs, sheets, drawers) stay in the body,
* because a scope or its ancestors may be transformed, scaled or clipped (`DrawerIndent` does all three) and `position: fixed`
* would then be laid out against that box; they carry the scope's `data-language` (and a `dark` or `light` class from its
* `className`) on their portal node instead, so the same variables resolve. A part's own `container` still wins, and a scope
* nested in another picks the nearest. The host takes no layout box and is the scope's last child (use `gap`, not `space-y-*`,
* on the scope's `className`). The scope and its ancestors are their owner's: a positioned scope with `overflow: hidden`
* clips the popups that open inside it, as any such box would.
*/
function LanguageScope({ language, className, style, children }) {
	const provided = useContext(LanguageContext);
	const [fetched, setFetched] = useState(null);
	const resolved = typeof language === "string" ? provided?.languages.find((l) => l.id === language) ?? builtinLanguages.get(language) ?? (fetched?.id === language ? fetched : void 0) : language;
	const missing = typeof language === "string" && resolved === void 0 ? language : null;
	const loadLanguage = provided?.loadLanguage;
	useEffect(() => {
		if (missing === null) return;
		let live = true;
		(loadLanguage && provided?.choices.some((c) => c.id === missing) ? loadLanguage : builtinLanguages.load)(missing).then((found) => live && found && setFetched(found), (error) => console.error(error));
		return () => void (live = false);
	}, [
		missing,
		loadLanguage,
		provided?.choices
	]);
	const linked = useContext(LinkedLanguagesContext);
	const known = resolved !== void 0 && (provided !== null && provided.language === resolved || typeof language === "string" && linked.includes(language));
	const css = useMemo(() => resolved && !known ? languageCss([resolved]) : null, [resolved, known]);
	const id = typeof language === "string" ? language : language.id;
	return /* @__PURE__ */ jsxs("div", {
		[LANGUAGE_ATTRIBUTE]: id,
		className,
		style,
		children: [css ? /* @__PURE__ */ jsx("style", { children: css }) : null, /* @__PURE__ */ jsx(PortalHost, {
			attributes: languageAttributes(id, className),
			children
		})]
	});
}
const ThemeContext = /* @__PURE__ */ createContext(null);
/** The nearest provider's state, or `null` outside one. */
function useOptionalTheme() {
	return useContext(ThemeContext);
}
/** The nearest provider's state; throws outside one, since a silent default would hide a wiring bug. */
function useTheme() {
	const value = useContext(ThemeContext);
	if (!value) throw new Error("useTheme() needs a <ThemeProvider> above it");
	return value;
}
/** Storage keys a provider persists under, suffixed to `storageKey`. */
const MODE_SUFFIX = ":mode";
const DENSITY_SUFFIX = ":density";
/** The storage key prefix the providers use unless given one. */
const DEFAULT_STORAGE_KEY = "kitora:theme-kit";
const CONTENTS = { display: "contents" };
const DENSITY_VALUES = ["compact", "comfortable"];
const isDensity = (v) => typeof v === "string" && DENSITY_VALUES.some((d) => d === v);
const defaultStorage = localThemeStorage();
/**
* Light, dark or system; compact or comfortable; optionally a generated theme. Each choice is
* controlled or not; uncontrolled ones persist through `storage` and are read back after hydration
* (the server cannot see them, so the first pass uses the defaults and never mismatches).
*/
function ThemeProvider({ mode: modeProp, defaultMode = "system", onModeChange, density: densityProp, defaultDensity = DEFAULT_THEME_CONFIG.density, onDensityChange, theme, target = "root", storage = defaultStorage, storageKey = DEFAULT_STORAGE_KEY, schemeSource, className, children, ...languageOptions }) {
	const persist = useCallback((suffix) => (value) => storage?.set(storageKey + suffix, value), [storage, storageKey]);
	const onMode = useCallback((m) => (persist(MODE_SUFFIX)(m), onModeChange?.(m)), [persist, onModeChange]);
	const onDensity = useCallback((d) => (persist(DENSITY_SUFFIX)(d), onDensityChange?.(d)), [persist, onDensityChange]);
	const [mode, setMode] = useControllable(modeProp, defaultMode, onMode);
	const [density, setDensity] = useControllable(densityProp, defaultDensity, onDensity);
	const [restoredFrom, setRestoredFrom] = useState(null);
	useEffect(() => {
		if (!storage || restoredFrom?.storage === storage && restoredFrom.key === storageKey) return;
		const m = storage.get(storageKey + MODE_SUFFIX);
		const d = storage.get(storageKey + DENSITY_SUFFIX);
		startTransition(() => {
			setRestoredFrom({
				storage,
				key: storageKey
			});
			if (modeProp === void 0 && isThemeMode(m) && m !== mode) setMode(m);
			if (densityProp === void 0 && isDensity(d) && d !== density) setDensity(d);
		});
	}, [
		storage,
		storageKey,
		restoredFrom,
		modeProp,
		densityProp,
		mode,
		density,
		setMode,
		setDensity
	]);
	const scheme = resolveScheme(mode, useSystemScheme(schemeSource));
	useEffect(() => {
		if (target !== "root" || typeof document === "undefined") return;
		const effective = theme && theme.config.density !== density ? buildTheme({
			...theme.config,
			density
		}, theme.overrides) : theme;
		return applyThemeToElement(document.documentElement, {
			scheme,
			density,
			css: effective ? toCss(effective) : null
		});
	}, [
		target,
		theme,
		scheme,
		density
	]);
	const linked = useLinkedLanguages(languageOptions.linkedLanguages);
	const { ready: languageReady, css: languageStyles, language, setLanguage, languages, choices, loadLanguage } = useLanguageState(languageOptions, storage, storageKey, target === "root", linked);
	useEffect(() => {
		if (target !== "root" || !languageReady || typeof document === "undefined") return;
		return applyLanguageToElement(document.documentElement, language.id);
	}, [
		target,
		languageReady,
		language.id
	]);
	const value = useMemo(() => ({
		mode,
		setMode,
		scheme,
		density,
		setDensity,
		theme,
		language,
		setLanguage
	}), [
		mode,
		setMode,
		scheme,
		density,
		setDensity,
		theme,
		language,
		setLanguage
	]);
	const languageValue = useMemo(() => ({
		language,
		setLanguage,
		languages,
		choices,
		loadLanguage
	}), [
		language,
		setLanguage,
		languages,
		choices,
		loadLanguage
	]);
	return /* @__PURE__ */ jsx(ThemeContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx(LanguageContext.Provider, {
			value: languageValue,
			children: /* @__PURE__ */ jsxs(LinkedLanguagesContext.Provider, {
				value: linked,
				children: [/* @__PURE__ */ jsx(LanguageStyles, {
					css: languageStyles,
					linked: linked.includes(language.id)
				}), target === "scope" ? /* @__PURE__ */ jsx("div", {
					[LANGUAGE_ATTRIBUTE]: language.id,
					style: CONTENTS,
					children: /* @__PURE__ */ jsx(PortalContainerProvider, {
						attributes: { [LANGUAGE_ATTRIBUTE]: language.id },
						children: /* @__PURE__ */ jsx(ThemeScope, {
							theme,
							scheme,
							density,
							className,
							children: /* @__PURE__ */ jsx(PortalHost, { children })
						})
					})
				}) : children]
			})
		})
	});
}
/** A pair's score, level and printed ratio, memoised. */
function useContrast(fg, bg, use = "text", algorithm = wcag2) {
	return useMemo(() => {
		if (!fg || !bg) return null;
		const score = algorithm.score(fg, bg);
		return {
			score,
			level: contrastLevel(score, use, algorithm),
			formatted: algorithm.format(score)
		};
	}, [
		fg,
		bg,
		use,
		algorithm
	]);
}
const defaultActions = browserExportActions();
/** The designer's state with no markup: config (controlled or not), the generated theme, the exporters. */
function useThemeDesigner(options = {}) {
	const initial = options.defaultConfig ?? DEFAULT_THEME_CONFIG;
	const [config, setConfig] = useControllable(options.config, initial, options.onConfigChange);
	const [previewScheme, setPreviewScheme] = useControllable(options.previewScheme, options.defaultPreviewScheme ?? "page", options.onPreviewSchemeChange);
	const generate = options.generate ?? buildTheme;
	const theme = useMemo(() => generate(config), [generate, config]);
	const update = useCallback((patch) => setConfig({
		...config,
		...patch
	}), [config, setConfig]);
	return {
		config,
		theme,
		setConfig,
		update,
		setBrandText: useCallback((text) => {
			const brand = brandFrom(text);
			if (brand) update({ brand });
			return brand !== null;
		}, [update]),
		reset: useCallback(() => setConfig(initial), [initial, setConfig]),
		previewScheme,
		setPreviewScheme,
		exporters: options.exporters ?? DEFAULT_EXPORTERS,
		actions: options.actions ?? defaultActions
	};
}
/**
* Where a {@link DirectionProvider} writes `dir`: `wrapper` renders a `<div dir>` around its
* children (a subtree flips, the page does not); `document` sets it on `<html>` for the provider's
* lifetime and restores the previous value after; `none` only provides the value through context
* (the host renders `dir` itself, e.g. on <html> from the server).
*/
const DIRECTION_TARGETS = [
	"wrapper",
	"document",
	"none"
];
const DirectionContext = /* @__PURE__ */ createContext(null);
/**
* Owns the reading direction for a subtree and feeds the direction contexts below it, so the parts
* inside (Slider, Tabs, Menu, ScrollArea) flip their keyboard and layout logic as well as their CSS.
* It writes into `@kitora/primitives`' DirectionProvider, which every part reads. Controlled (`dir`) or
* not (`defaultDir`); `useDirection()` reads it below.
*/
function DirectionProvider({ dir: dirProp, defaultDir = "ltr", onDirChange, target = "wrapper", className, style, children }) {
	const [dir, setDir] = useControllable(dirProp, defaultDir, onDirChange);
	const toggle = useCallback(() => setDir(flipDirection(dir)), [dir, setDir]);
	const value = useMemo(() => ({
		dir,
		setDir,
		toggle
	}), [
		dir,
		setDir,
		toggle
	]);
	useEffect(() => {
		if (target !== "document" || typeof document === "undefined") return;
		return applyDirection(document.documentElement, dir);
	}, [target, dir]);
	const inner = /* @__PURE__ */ jsx(DirectionContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx(DirectionProvider$1, {
			direction: dir,
			children
		})
	});
	if (target !== "wrapper") return inner;
	return /* @__PURE__ */ jsx("div", {
		dir,
		"data-direction": dir,
		className,
		style,
		children: inner
	});
}
/** The nearest provider's state and setters, or `null` outside one. */
function useOptionalDirectionState() {
	return useContext(DirectionContext);
}
/** The nearest provider's state and setters; throws outside a {@link DirectionProvider}. */
function useDirectionState() {
	const v = useContext(DirectionContext);
	if (!v) throw new Error("useDirectionState must be used inside <DirectionProvider>.");
	return v;
}
const subscribeToDocumentDirection = (onChange) => typeof document === "undefined" ? () => {} : observeDirection(document.documentElement, onChange);
/**
* The reading direction here: the nearest {@link DirectionProvider}'s; outside one, the nearest
* `dir` attribute above `ref` (or on `<html>` without a ref), kept live; `ltr` on the server.
*/
function useDirection(ref) {
	const provided = useContext(DirectionContext);
	const fromDom = useSyncExternalStore(subscribeToDocumentDirection, () => readDirection(ref?.current ?? (typeof document === "undefined" ? null : document.documentElement)), () => "ltr");
	return provided?.dir ?? fromDom;
}
//#endregion
export { DEFAULT_STORAGE_KEY, DIRECTION_TARGETS, DirectionProvider, LANGUAGE_SUFFIX, LanguageProvider, LanguageScope, SAVED_LANGUAGES_SUFFIX, SavedLanguagesProvider, ThemeProvider, ThemeScope, parseSavedLanguages, resolveScheme, savedLanguageProblems, scopedCss, useContrast, useControllable, useDirection, useDirectionState, useDocumentScheme, useLanguage, useLayout, useOptionalDirectionState, useOptionalLanguage, useOptionalSavedLanguages, useOptionalTheme, useSavedLanguages, useSystemScheme, useTheme, useThemeDesigner };
