import { Oklch } from "../core/color.js";
import { DensityName } from "../core/scales.js";
import { Scheme } from "../core/theme.js";
import { Direction } from "../core/direction.js";
import { BASE_SHADOW_STEPS, BaseShadowStep, Declaration, LANGUAGE_ATTRIBUTE, LANGUAGE_BOOT_STYLE_ID, LANGUAGE_BOUNDARY, LANGUAGE_CSS_SUFFIX, LANGUAGE_LAYERS, LANGUAGE_STYLE_ID, LanguageTarget, SLOT_VAR_PREFIX, TRANSLUCENT_PANEL_OPACITY, applyLanguageToElement, baseDeclarations, languageBootScript, languageColors, languageCss, languageCssRecord, languageDeclarations, languageSelectors, slotDeclarations } from "./language.js";
import { CODE_COLOR_KINDS, CODE_PALETTE_COLORS, CodeColorKind, CodeColors } from "./code.js";
//#region src/dom/index.d.ts
/** The modes a user picks; `system` follows the OS. */
export declare const THEME_MODES: readonly ["light", "dark", "system"];
/** A mode a user picks: `light`, `dark` or `system`. */
export type ThemeMode = (typeof THEME_MODES)[number];
/** Whether `value` is a {@link ThemeMode}; use it to read a stored or untrusted choice. */
export declare function isThemeMode(value: unknown): value is ThemeMode;
/** Where a preference is kept. Synchronous so the first render already has it. */
export interface ThemeStorage {
  readonly get: (key: string) => string | null;
  readonly set: (key: string, value: string) => void;
}
/** `localStorage`, tolerant of private windows and SSR (reads `null`, writes nothing). */
export declare function localThemeStorage(): ThemeStorage;
/** In-memory storage for tests, previews and SSR. */
export declare function memoryThemeStorage(initial?: Readonly<Record<string, string>>): ThemeStorage;
/** Where the OS colour scheme comes from. */
export interface SchemeSource {
  readonly get: () => Scheme;
  readonly subscribe: (onChange: () => void) => () => void;
}
/** `prefers-color-scheme` via `matchMedia`; light where there is no window (SSR). */
export declare function mediaSchemeSource(): SchemeSource;
/** A scheme source that never changes (tests, screenshots, a forced preview). */
export declare function fixedSchemeSource(scheme: Scheme): SchemeSource;
/** The class src/styles.css keys dark tokens and the `dark:` variant on. */
export declare const DARK_CLASS = "dark";
/** The storage key prefix the providers use unless given one. */
export declare const DEFAULT_STORAGE_KEY = "kitora:theme-kit";
/** Storage suffix (after the provider's `storageKey`) of the mode: `light`, `dark` or `system`. */
export declare const MODE_SUFFIX = ":mode";
/** Storage suffix (after the provider's `storageKey`) of the density. */
export declare const DENSITY_SUFFIX = ":density";
/** Storage suffix (after the provider's `storageKey`) of the design language's id. */
export declare const LANGUAGE_SUFFIX = ":language";
/** What {@link themeInitScript} reads; the same options the `ThemeProvider` takes, with its defaults. */
export interface ThemeInitScriptOptions {
  /** The provider's `storageKey`. @default "kitora:theme-kit" */
  readonly storageKey?: string;
  /** The provider's `defaultMode`, used when nothing is stored. @default "system" */
  readonly defaultMode?: ThemeMode;
  /** The provider's `defaultDensity`. @default "compact" */
  readonly defaultDensity?: DensityName;
  /** Also put the density on `<html>` (`data-density`, as the provider does); off for a page whose provider leaves it alone. @default true */
  readonly density?: boolean;
  /** Also restore the stored design language (and its stylesheet) before paint ({@link languageBootScript}). @default true */
  readonly language?: boolean;
}
/**
 * A dependency-free script for a raw `<script>` at the top of `<head>` that puts the stored mode, density and design
 * language on `<html>` before the first paint, as the `ThemeProvider` with the same options would (the `dark` class,
 * `color-scheme`, `data-theme`, `data-density`, `data-language`): a user who chose dark sees no white first frame on a
 * hard load. Built from the provider's own storage keys, mode names and "system" query, so the two cannot drift.
 * Storage that throws (a private window, blocked cookies) leaves the defaults.
 */
export declare function themeInitScript(options?: ThemeInitScriptOptions): string;
/**
 * The scheme the page SHOWS, read from the `dark` class on an element (`<html>` by default) and
 * watched with a MutationObserver, so a toggle from any source (this kit's provider, next-themes, a
 * hand-written script) is seen live. `light` with no document (a server render).
 */
export declare function classSchemeSource(element?: Element): SchemeSource;
/** What {@link applyThemeToElement} writes. */
export interface AppliedTheme {
  readonly scheme: Scheme;
  readonly density: string;
  /** A stylesheet to install (the generated variables), or `null` to leave the page's own tokens. */
  readonly css: string | null;
}
/** Id of the `<style>` element {@link applyThemeToElement} owns in `document.head`. */
export declare const ROOT_STYLE_ID = "kitora-theme";
/**
 * Puts a theme on an element (usually `<html>`): the `dark` class, `color-scheme`, `data-theme` and
 * `data-density`, and the generated stylesheet in one owned `<style>`. Returns an undo for the style.
 */
export declare function applyThemeToElement(el: HTMLElement, applied: AppliedTheme): () => void;
/** The live value of each named custom property on `el` (`--primary` → colour), unparsable ones skipped. */
export declare function readTokens(el: Element, names: readonly string[]): ReadonlyMap<string, Oklch>;
/**
 * What the designer's Export part does with generated text: copy it and save it as a file. A seam so a
 * host can route exports elsewhere (a VS Code webview message, a server upload, a Figma plugin bridge)
 * instead of the browser's clipboard and a download link.
 */
export interface ExportActions {
  /** Resolves when the text is on the clipboard (or wherever "copy" goes); rejects when it could not be. */
  readonly copy: (text: string) => Promise<void>;
  readonly download: (filename: string, text: string) => void;
}
/** The browser default: `navigator.clipboard` and an `<a download>` click on a Blob URL. */
export declare function browserExportActions(): ExportActions;
/** The `dir` that applies to `el`: its own or the nearest ancestor's attribute, else `ltr`. */
export declare function readDirection(el: Element | null | undefined): Direction;
/** Sets `dir` on `el` and returns a function that puts the previous attribute back (or removes it). */
export declare function applyDirection(el: Element, dir: Direction): () => void;
/** Calls `onChange` whenever a `dir` attribute changes anywhere under `root`; returns the unsubscribe. */
export declare function observeDirection(root: Element, onChange: () => void): () => void;
//#endregion
export { BASE_SHADOW_STEPS, BaseShadowStep, CODE_COLOR_KINDS, CODE_PALETTE_COLORS, CodeColorKind, CodeColors, Declaration, LANGUAGE_ATTRIBUTE, LANGUAGE_BOOT_STYLE_ID, LANGUAGE_BOUNDARY, LANGUAGE_CSS_SUFFIX, LANGUAGE_LAYERS, LANGUAGE_STYLE_ID, LanguageTarget, SLOT_VAR_PREFIX, TRANSLUCENT_PANEL_OPACITY, applyLanguageToElement, baseDeclarations, languageBootScript, languageColors, languageCss, languageCssRecord, languageDeclarations, languageSelectors, slotDeclarations };