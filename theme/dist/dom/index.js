import { parseColor } from "../core/color.js";
import { DENSITIES } from "../core/scales.js";
import { DEFAULT_THEME_CONFIG } from "../core/theme.js";
import { resolveDirection } from "../core/direction.js";
import { CODE_COLOR_KINDS, CODE_PALETTE_COLORS } from "./code.js";
import { BASE_SHADOW_STEPS, LANGUAGE_ATTRIBUTE, LANGUAGE_BOOT_STYLE_ID, LANGUAGE_BOUNDARY, LANGUAGE_CSS_SUFFIX, LANGUAGE_LAYERS, LANGUAGE_STYLE_ID, SLOT_VAR_PREFIX, TRANSLUCENT_PANEL_OPACITY, applyLanguageToElement, baseDeclarations, languageBootScript, languageColors, languageCss, languageCssRecord, languageDeclarations, languageSelectors, slotDeclarations } from "./language.js";
//#region src/dom/index.ts
/** The modes a user picks; `system` follows the OS. */
const THEME_MODES = [
	"light",
	"dark",
	"system"
];
/** Whether `value` is a {@link ThemeMode}; use it to read a stored or untrusted choice. */
function isThemeMode(value) {
	return typeof value === "string" && THEME_MODES.some((m) => m === value);
}
/** `localStorage`, tolerant of private windows and SSR (reads `null`, writes nothing). */
function localThemeStorage() {
	return {
		get: (key) => {
			try {
				return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
			} catch {
				return null;
			}
		},
		set: (key, value) => {
			try {
				if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
			} catch {}
		}
	};
}
/** In-memory storage for tests, previews and SSR. */
function memoryThemeStorage(initial = {}) {
	const map = new Map(Object.entries(initial));
	return {
		get: (key) => map.get(key) ?? null,
		set: (key, value) => void map.set(key, value)
	};
}
const DARK_QUERY = "(prefers-color-scheme: dark)";
/** `prefers-color-scheme` via `matchMedia`; light where there is no window (SSR). */
function mediaSchemeSource() {
	const query = () => typeof window === "undefined" || typeof window.matchMedia !== "function" ? null : window.matchMedia(DARK_QUERY);
	return {
		get: () => query()?.matches ? "dark" : "light",
		subscribe: (onChange) => {
			const q = query();
			if (!q) return () => {};
			q.addEventListener("change", onChange);
			return () => q.removeEventListener("change", onChange);
		}
	};
}
/** A scheme source that never changes (tests, screenshots, a forced preview). */
function fixedSchemeSource(scheme) {
	return {
		get: () => scheme,
		subscribe: () => () => {}
	};
}
/** The class src/styles.css keys dark tokens and the `dark:` variant on. */
const DARK_CLASS = "dark";
/** The storage key prefix the providers use unless given one. */
const DEFAULT_STORAGE_KEY = "kitora:theme-kit";
/** Storage suffix (after the provider's `storageKey`) of the mode: `light`, `dark` or `system`. */
const MODE_SUFFIX = ":mode";
/** Storage suffix (after the provider's `storageKey`) of the density. */
const DENSITY_SUFFIX = ":density";
/** Storage suffix (after the provider's `storageKey`) of the design language's id. */
const LANGUAGE_SUFFIX = ":language";
/**
* A dependency-free script for a raw `<script>` at the top of `<head>` that puts the stored mode, density and design
* language on `<html>` before the first paint, as the `ThemeProvider` with the same options would (the `dark` class,
* `color-scheme`, `data-theme`, `data-density`, `data-language`): a user who chose dark sees no white first frame on a
* hard load. Built from the provider's own storage keys, mode names and "system" query, so the two cannot drift.
* Storage that throws (a private window, blocked cookies) leaves the defaults.
*/
function themeInitScript(options = {}) {
	const { storageKey = DEFAULT_STORAGE_KEY, defaultMode = "system", defaultDensity = DEFAULT_THEME_CONFIG.density, density = true, language = true } = options;
	const j = JSON.stringify;
	const mode = `(function(){var d=document.documentElement,m=null,n=null;try{m=localStorage.getItem(${j(storageKey + MODE_SUFFIX)});n=localStorage.getItem(${j(storageKey + DENSITY_SUFFIX)})}catch(e){}if(${j(THEME_MODES)}.indexOf(m)<0)m=${j(defaultMode)};if(${j(DENSITIES)}.indexOf(n)<0)n=${j(defaultDensity)};var k=m===${j("dark")}||m===${j("system")}&&!!window.matchMedia&&matchMedia(${j(DARK_QUERY)}).matches,s=k?${j("dark")}:${j("light")};d.classList.toggle(${j(DARK_CLASS)},k);d.style.colorScheme=s;d.setAttribute("data-theme",s);${density ? "d.setAttribute(\"data-density\",n)" : ""}})();`;
	return language ? mode + languageBootScript(storageKey + LANGUAGE_SUFFIX) : mode;
}
/**
* The scheme the page SHOWS, read from the `dark` class on an element (`<html>` by default) and
* watched with a MutationObserver, so a toggle from any source (this kit's provider, next-themes, a
* hand-written script) is seen live. `light` with no document (a server render).
*/
function classSchemeSource(element) {
	const target = () => element ?? (typeof document === "undefined" ? null : document.documentElement);
	return {
		get: () => target()?.classList.contains("dark") ? "dark" : "light",
		subscribe: (onChange) => {
			const el = target();
			if (el === null || typeof MutationObserver === "undefined") return () => {};
			const observer = new MutationObserver(onChange);
			observer.observe(el, {
				attributes: true,
				attributeFilter: ["class"]
			});
			return () => observer.disconnect();
		}
	};
}
/** Id of the `<style>` element {@link applyThemeToElement} owns in `document.head`. */
const ROOT_STYLE_ID = "kitora-theme";
/**
* Puts a theme on an element (usually `<html>`): the `dark` class, `color-scheme`, `data-theme` and
* `data-density`, and the generated stylesheet in one owned `<style>`. Returns an undo for the style.
*/
function applyThemeToElement(el, applied) {
	el.classList.toggle(DARK_CLASS, applied.scheme === "dark");
	el.style.colorScheme = applied.scheme;
	el.dataset.theme = applied.scheme;
	el.dataset.density = applied.density;
	const doc = el.ownerDocument;
	let style = doc.getElementById(ROOT_STYLE_ID);
	if (applied.css === null) {
		style?.remove();
		return () => {};
	}
	if (!style) {
		style = doc.createElement("style");
		style.id = ROOT_STYLE_ID;
		doc.head.append(style);
	}
	style.textContent = applied.css;
	return () => style.remove();
}
/** The live value of each named custom property on `el` (`--primary` → colour), unparsable ones skipped. */
function readTokens(el, names) {
	const computed = getComputedStyle(el);
	const out = /* @__PURE__ */ new Map();
	for (const name of names) {
		const color = parseColor(computed.getPropertyValue(`--${name}`));
		if (color) out.set(name, color);
	}
	return out;
}
/** The browser default: `navigator.clipboard` and an `<a download>` click on a Blob URL. */
function browserExportActions() {
	return {
		copy: async (text) => {
			if (typeof navigator === "undefined" || !navigator.clipboard) throw new Error("Clipboard is not available here");
			await navigator.clipboard.writeText(text);
		},
		download: (filename, text) => {
			if (typeof document === "undefined") return;
			const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
			const a = document.createElement("a");
			a.href = url;
			a.download = filename;
			a.click();
			URL.revokeObjectURL(url);
		}
	};
}
/** The `dir` that applies to `el`: its own or the nearest ancestor's attribute, else `ltr`. */
function readDirection(el) {
	return resolveDirection(el?.closest("[dir]")?.getAttribute("dir"));
}
/** Sets `dir` on `el` and returns a function that puts the previous attribute back (or removes it). */
function applyDirection(el, dir) {
	const previous = el.getAttribute("dir");
	el.setAttribute("dir", dir);
	return () => {
		if (previous === null) el.removeAttribute("dir");
		else el.setAttribute("dir", previous);
	};
}
/** Calls `onChange` whenever a `dir` attribute changes anywhere under `root`; returns the unsubscribe. */
function observeDirection(root, onChange) {
	if (typeof MutationObserver === "undefined") return () => {};
	const observer = new MutationObserver(onChange);
	observer.observe(root, {
		attributes: true,
		attributeFilter: ["dir"],
		subtree: true
	});
	return () => observer.disconnect();
}
//#endregion
export { BASE_SHADOW_STEPS, CODE_COLOR_KINDS, CODE_PALETTE_COLORS, DARK_CLASS, DEFAULT_STORAGE_KEY, DENSITY_SUFFIX, LANGUAGE_ATTRIBUTE, LANGUAGE_BOOT_STYLE_ID, LANGUAGE_BOUNDARY, LANGUAGE_CSS_SUFFIX, LANGUAGE_LAYERS, LANGUAGE_STYLE_ID, LANGUAGE_SUFFIX, MODE_SUFFIX, ROOT_STYLE_ID, SLOT_VAR_PREFIX, THEME_MODES, TRANSLUCENT_PANEL_OPACITY, applyDirection, applyLanguageToElement, applyThemeToElement, baseDeclarations, browserExportActions, classSchemeSource, fixedSchemeSource, isThemeMode, languageBootScript, languageColors, languageCss, languageCssRecord, languageDeclarations, languageSelectors, localThemeStorage, mediaSchemeSource, memoryThemeStorage, observeDirection, readDirection, readTokens, slotDeclarations, themeInitScript };
