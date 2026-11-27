import { ColorTokens, Scheme } from "../core/theme.js";
import { DesignLanguage } from "../core/language.js";
//#region src/dom/language.d.ts
/** The attribute that names the active language, on <html> or on a scope element. */
export declare const LANGUAGE_ATTRIBUTE = "data-language";
/** Prefix of every slot variable (`--dk-button-h-md`). Components name these; the guard test pins both sides. */
export declare const SLOT_VAR_PREFIX = "--dk-";
/** Id of the `<style>` a host installs with {@link languageCss} (the React layer renders it inline). */
export declare const LANGUAGE_STYLE_ID = "kitora-languages";
/** One CSS declaration, `[property, value]` (a custom property or a plain one such as `font-family`). */
export type Declaration = readonly [string, string];
/**
 * How opaque a translucent panel (menu, popover, sheet) is, per scheme: the least see-through value that keeps body
 * and muted text at 4.5:1 with the page's darkest or lightest colour right behind it (before the blur, which only
 * evens it out). A dark panel needs more: a light page area behind it lifts the panel toward its own text colour.
 */
export declare const TRANSLUCENT_PANEL_OPACITY: { readonly [S in Scheme]: number; };
/** Where a block of declarations lands: `<body>` under a root `data-language`, or a scope element. */
export type LanguageTarget = "root" | "scope";
/** The slot variables of a language for one scheme (every one, always, so a nested scope resets its parent's). */
export declare function slotDeclarations(language: DesignLanguage, scheme: Scheme): readonly Declaration[];
/** The Tailwind shadow steps a host routes through `--dk-base-shadow-<step>` (src/styles.css: `--shadow-sm: var(--dk-base-shadow-sm, <its own>)`). */
export declare const BASE_SHADOW_STEPS: readonly ["xs", "sm", "md", "lg", "xl", "2xl"];
/** One Tailwind shadow step, `xs` … `2xl`. */
export type BaseShadowStep = (typeof BASE_SHADOW_STEPS)[number];
/**
 * The base slot for one target: the radius, and the shadow scale as `--dk-base-shadow-<step>`. The page's own scale (`host`) writes
 * nothing at the root (src/styles.css's fallbacks are its scale), and in a scope clears an outer language's (`initial` makes `var()`
 * take its fallback again).
 */
export declare function baseDeclarations(language: DesignLanguage, target: LanguageTarget): readonly Declaration[];
/** A generated language's colour tokens for both schemes (overrides on top of the contrast-checked theme). */
export declare function languageColors(language: DesignLanguage): { readonly [S in Scheme]: ColorTokens; } | null;
/** Everything a language sets for one scheme at one target: slot variables, colours, and (once, in light, inherited by dark) the font and the base slot. */
export declare function languageDeclarations(language: DesignLanguage, scheme: Scheme, target: LanguageTarget): readonly Declaration[];
/**
 * Where a scheme or a theme can change below a language: a `dark` / `light` class or a ThemeScope. A
 * custom property's `var()` is resolved on the element that declares it, so `--dk-tabs-selected:
 * var(--background)` declared on <body> would carry body's background into a dark-pinned subtree. Slot
 * variables are therefore declared again on every boundary, where they resolve against that subtree's
 * own tokens, radius and spacing.
 */
export declare const LANGUAGE_BOUNDARY = ":is(.dark, .light, [data-theme-scope])";
/**
 * Cascade layers for the two targets, scope after root: a scope always sits inside the root, so the
 * later layer makes the nearest language win whatever the selectors' specificity. Appended after
 * Tailwind's layers; nothing unlayered declares these variables.
 */
export declare const LANGUAGE_LAYERS: {
  readonly root: "kitora-language.root";
  readonly scope: "kitora-language.scope";
};
/**
 * The selectors for a language: the element that carries its colours and font, and the element plus
 * every boundary below it that carries its slot variables, per scheme. At the root the variables go
 * on <body>, not <html>: a host may set tokens inline on <html> (a theme lab does), and inline styles
 * beat any stylesheet, while a value on body wins by being closer (portals mount in body too).
 */
export declare function languageSelectors(id: string): { readonly [T in LanguageTarget]: { readonly [S in Scheme]: string; }; };
/**
 * One stylesheet for every language given: the host captures plus, per language and target (in its
 * layer), the colours and font on the language's element and the slot variables there and on every
 * {@link LANGUAGE_BOUNDARY} below it, light then dark. Install it once (the React layer renders it
 * inline, so it is in the server HTML); then `data-language` on <html> or on any element picks the
 * language below it.
 */
export declare function languageCss(input: readonly DesignLanguage[]): string;
/** Sets `data-language` on `el` (usually <html>) and returns a function that puts the previous value back. */
export declare function applyLanguageToElement(el: Element, id: string): () => void;
/**
 * Suffix (after the language's storage key) of the stored copy of the active language's stylesheet: `<id>` + newline +
 * its {@link languageCss}. The providers write it when the language settles; {@link languageBootScript} installs it before
 * first paint, because the server HTML carries only the default language's stylesheet.
 */
export declare const LANGUAGE_CSS_SUFFIX = ":css";
/** Id of the `<style>` the boot script installs from that copy; the provider removes it once its own stylesheet is in. */
export declare const LANGUAGE_BOOT_STYLE_ID = "kitora-language-boot";
/** The stored copy of a language's stylesheet ({@link LANGUAGE_CSS_SUFFIX}). */
export declare function languageCssRecord(id: string, css: string): string;
/**
 * A tiny script for the document <head> that sets `data-language` from storage before first paint, so
 * a reload in a non-default language does not flash the default first. The server HTML carries the default
 * language's stylesheet only, so the script also installs the stored copy of the chosen language's stylesheet
 * (`storageKey` + {@link LANGUAGE_CSS_SUFFIX}) when it is for the same language.
 */
export declare function languageBootScript(storageKey: string): string;
//#endregion