import { Oklch } from "../core/color.js";
import { ContrastAlgorithm, ContrastUse } from "../core/contrast.js";
import { DensityName } from "../core/scales.js";
import { Scheme, Theme, ThemeConfig } from "../core/theme.js";
import { ThemeExporter } from "../core/export.js";
import { Direction } from "../core/direction.js";
import { DesignLanguage, LanguageChoice, LanguageRegistry } from "../core/language.js";
import { LayoutPreset } from "../core/layout.js";
import { ExportActions, SchemeSource, ThemeMode, ThemeStorage } from "../dom/index.js";
import { ParsedSavedLanguages, SAVED_LANGUAGES_SUFFIX, SavedLanguages, SavedLanguagesOptions, SavedLanguagesProvider, parseSavedLanguages, savedLanguageProblems, useOptionalSavedLanguages, useSavedLanguages } from "./saved-languages.js";
import { CSSProperties, ReactNode, RefObject } from "react";
//#region src/react/index.d.ts
/** One value that is controlled when `value` is given and owned here otherwise. */
export declare function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void): readonly [T, (next: T) => void];
/** The OS scheme from a source, live. Renders `light` on the server and on the first client pass. */
export declare function useSystemScheme(source?: SchemeSource): Scheme;
/**
 * The scheme the document shows (the `dark` class on `<html>`), live, whoever set it. For a widget
 * that must match the page without sitting under a ThemeProvider. `light` on the server and while
 * hydrating; a client-side mount reads the live class at once, so there is no light flash.
 */
export declare function useDocumentScheme(source?: SchemeSource): Scheme;
/** A mode resolved to the scheme it shows. */
export declare function resolveScheme(mode: ThemeMode, system: Scheme): Scheme;
/** The scoped stylesheet a {@link ThemeScope} installs: light on the scope, dark under any `.dark`, or one pinned scheme. */
export declare function scopedCss(theme: Theme, selector: string, scheme?: Scheme): string;
export interface ThemeScopeProps {
  /** A generated theme for this subtree; omit to keep the inherited tokens (and only change scheme or density). */
  readonly theme?: Theme;
  /** Pin the subtree to a scheme; omit to follow the page (the nearest `.dark` ancestor). */
  readonly scheme?: Scheme;
  /** The density for this subtree; omit to keep the inherited one. */
  readonly density?: DensityName;
  /** Whether to paint `background` and `foreground` on the scope element, so the tokens are visible. @default true */
  readonly paint?: boolean;
  /** Classes for the scope element. */
  readonly className?: string;
  /** Inline styles for the scope element. */
  readonly style?: CSSProperties;
  /** The subtree that takes the theme. */
  readonly children?: ReactNode;
}
/**
 * A subtree with its own theme. Tokens are CSS variables, so everything inside, any kit, re-colours with
 * no prop drilling. A pinned `dark` adds the `dark` class so `dark:` utilities match too, and a pinned
 * `light` adds the `light` class, which src/styles.css's `dark:` variant excludes, so a light subtree
 * inside a dark page stops matching `dark:` utilities. Limit (from styles.css): a `.dark` nested inside
 * that `.light` does not switch `dark:` back on.
 */
export declare function ThemeScope({ theme, scheme, density, paint, className, style, children }: ThemeScopeProps): import("react/jsx-runtime").JSX.Element;
/** What the nearest language provider exposes. */
export interface LanguageContextValue {
  /** The active language (a stale or unknown stored id resolves to the registry's default). */
  readonly language: DesignLanguage;
  /**
   * Picks a language by id. One offered through a loader (the built-ins after Kitora) loads first: the provider keeps
   * showing the current language until its data is in, then switches, with no flash.
   */
  readonly setLanguage: (id: string) => void;
  /** Every language whose data is loaded, in registration order. */
  readonly languages: readonly DesignLanguage[];
  /** Every language on offer, loaded or not, in registration order (what a picker lists). */
  readonly choices: readonly LanguageChoice[];
  /**
   * Loads a language offered through a loader, without switching to it (resolves at once for a loaded one, to `undefined`
   * for an id not on offer): await it before reading a language's data, or call it to fetch one ahead of a pick.
   */
  readonly loadLanguage: (id: string) => Promise<DesignLanguage | undefined>;
}
/** The nearest language provider's state, or `null` outside one. */
export declare function useOptionalLanguage(): LanguageContextValue | null;
/** The nearest language provider's state; throws outside one (a silent default would hide a wiring bug). */
export declare function useLanguage(): LanguageContextValue;
/**
 * The layout preset of the active language (`layoutFor(language)`): read it to pick the windows kit's chrome and toolbar
 * placement, the shell's header placement and the sidebar's surface and active row. Throws outside a provider, like
 * {@link useLanguage}.
 */
export declare function useLayout(): LayoutPreset;
/** Storage suffix a language choice persists under (after the provider's `storageKey`). */
export declare const LANGUAGE_SUFFIX = ":language";
/** The language props {@link LanguageProvider} and {@link ThemeProvider} share. */
export interface LanguageOptions {
  /** Controlled language id. */
  readonly language?: string;
  /** Starting language id when uncontrolled; default the registry's default. */
  readonly defaultLanguage?: string;
  /** Called when the user picks a language, with its id. */
  readonly onLanguageChange?: (id: string) => void;
  /** The languages on offer; default the built-ins (`builtinLanguageRegistry()`: Kitora loaded, the others loaded when picked). Register an app's own on a registry from `builtinLanguageRegistry()`. */
  readonly languages?: LanguageRegistry;
  /**
   * Ids of languages whose stylesheet the page already loads from a file of its own: a host that writes
   * `languageCss([language])` into its stylesheet at build time, so every page fetches it once and caches it. While one
   * of them is active the provider renders no inline `<style>` for it and keeps no copy of it for the boot script, and a
   * {@link LanguageScope} that names one by id renders none either. Nested providers inherit the list. Default none: every
   * language's stylesheet is inline.
   */
  readonly linkedLanguages?: readonly string[];
}
export interface LanguageProviderProps extends LanguageOptions {
  /** `root` sets `data-language` on <html> (a whole app); `scope` wraps the children (a preview, an embed) and their popups portal into the wrapper. @default "root" */
  readonly target?: "root" | "scope";
  /** Where an uncontrolled choice persists; `null` for none, `localStorage` when omitted. @default `defaultStorage` */
  readonly storage?: ThemeStorage | null;
  /** Prefix of the storage key; the choice is stored at `storageKey + LANGUAGE_SUFFIX`. @default "kitora:theme-kit" */
  readonly storageKey?: string;
  /** The scope wrapper's class (`target="scope"` only). */
  readonly className?: string;
  /** The app or subtree that takes the language. */
  readonly children?: ReactNode;
}
/**
 * A design language for an app whose light/dark switch lives elsewhere (its own toggle, next-themes).
 * {@link ThemeProvider} takes the same props when it owns the scheme too. Switching only changes
 * `data-language`; every primitive re-reads its slot variables through CSS, so nothing re-renders.
 */
export declare function LanguageProvider({ target, storage, storageKey, className, children, ...options }: LanguageProviderProps): import("react/jsx-runtime").JSX.Element;
export interface LanguageScopeProps {
  /**
   * The language for this subtree, by id (looked up in the nearest provider's languages, else the built-ins) or as data. An
   * id offered through a loader that is not loaded yet loads first; until then the subtree shows the surrounding language.
   * Pass the data to have it in the first render (a server-rendered page).
   */
  readonly language: string | DesignLanguage;
  /** Classes for the scope wrapper. */
  readonly className?: string;
  /** Inline styles for the scope wrapper. */
  readonly style?: CSSProperties;
  /** The subtree that takes the language. */
  readonly children?: ReactNode;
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
export declare function LanguageScope({ language, className, style, children }: LanguageScopeProps): import("react/jsx-runtime").JSX.Element;
/** What {@link useTheme} returns: the mode, scheme, density, theme and language, with their setters. */
export interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly setMode: (mode: ThemeMode) => void;
  /** The scheme on screen (`system` resolved). */
  readonly scheme: Scheme;
  readonly density: DensityName;
  readonly setDensity: (density: DensityName) => void;
  readonly theme: Theme | undefined;
  /** The active design language and its setter (the same state {@link useLanguage} reads). */
  readonly language: DesignLanguage;
  readonly setLanguage: (id: string) => void;
}
/** The nearest provider's state, or `null` outside one. */
export declare function useOptionalTheme(): ThemeContextValue | null;
/** The nearest provider's state; throws outside one, since a silent default would hide a wiring bug. */
export declare function useTheme(): ThemeContextValue;
/** The storage key prefix the providers use unless given one. */
export declare const DEFAULT_STORAGE_KEY = "kitora:theme-kit";
export interface ThemeProviderProps extends LanguageOptions {
  /** Controlled mode: `light`, `dark` or `system`. */
  readonly mode?: ThemeMode;
  /** Starting mode when uncontrolled. @default "system" */
  readonly defaultMode?: ThemeMode;
  /** Called when the user picks a mode, with the new mode. */
  readonly onModeChange?: (mode: ThemeMode) => void;
  /** Controlled density. */
  readonly density?: DensityName;
  /** Starting density when uncontrolled. @default "compact" */
  readonly defaultDensity?: DensityName;
  /** Called when the user picks a density, with the new density. */
  readonly onDensityChange?: (density: DensityName) => void;
  /** A generated theme to install; omit to keep the page's own tokens. */
  readonly theme?: Theme;
  /** `root` writes to `<html>` (an app); `scope` wraps the children in a {@link ThemeScope} (a preview, an embed). @default "root" */
  readonly target?: "root" | "scope";
  /** Where uncontrolled choices persist; `null` for none, `localStorage` when omitted. @default `defaultStorage` */
  readonly storage?: ThemeStorage | null;
  /** Prefix of the storage keys the mode, density and language persist under. @default "kitora:theme-kit" */
  readonly storageKey?: string;
  /** Where the system scheme comes from when the mode is `system`; default the `prefers-color-scheme` media query. */
  readonly schemeSource?: SchemeSource;
  /** Classes for the scope wrapper (`target="scope"` only). */
  readonly className?: string;
  /** The app or subtree that takes the theme. */
  readonly children?: ReactNode;
}
/**
 * Light, dark or system; compact or comfortable; optionally a generated theme. Each choice is
 * controlled or not; uncontrolled ones persist through `storage` and are read back after hydration
 * (the server cannot see them, so the first pass uses the defaults and never mismatches).
 */
export declare function ThemeProvider({ mode: modeProp, defaultMode, onModeChange, density: densityProp, defaultDensity, onDensityChange, theme, target, storage, storageKey, schemeSource, className, children, ...languageOptions }: ThemeProviderProps): import("react/jsx-runtime").JSX.Element;
/** A pair's score, level and printed ratio, memoised. */
export declare function useContrast(fg: Oklch | null, bg: Oklch | null, use?: ContrastUse, algorithm?: ContrastAlgorithm): {
  score: number;
  level: "AAA" | "AA" | "fail";
  formatted: string;
} | null;
/** What the theme designer edits. */
export interface ThemeDesignerState {
  /** The config being edited. */
  readonly config: ThemeConfig;
  /** The theme generated from `config`. */
  readonly theme: Theme;
  /** Replaces the whole config. */
  readonly setConfig: (config: ThemeConfig) => void;
  /** Merges a patch into the config. */
  readonly update: (patch: Partial<ThemeConfig>) => void;
  /** Sets the brand from colour text; returns false (and changes nothing) when it does not parse. */
  readonly setBrandText: (text: string) => boolean;
  /** Puts the config back to its starting value. */
  readonly reset: () => void;
  /** The scheme the preview shows: `page` follows the surrounding page. */
  readonly previewScheme: PreviewScheme;
  /** Sets the scheme the preview shows. */
  readonly setPreviewScheme: (scheme: PreviewScheme) => void;
  /** The export formats on offer. */
  readonly exporters: readonly ThemeExporter[];
  /** Where Copy and Download send exported text. */
  readonly actions: ExportActions;
}
/** The scheme a designer preview shows: `page` follows the surrounding page. */
export type PreviewScheme = Scheme | "page";
/** Turns a config into a theme. The default is {@link buildTheme}; swap it to post-process tokens or call your own generator. */
export type ThemeGenerator = (config: ThemeConfig) => Theme;
/** Options for {@link useThemeDesigner}: the config and preview scheme (each controlled or not), the exporters, the generator and the export actions. */
export interface ThemeDesignerOptions {
  /** Controlled config. */
  readonly config?: ThemeConfig;
  /** Starting config when uncontrolled; default `DEFAULT_THEME_CONFIG`. */
  readonly defaultConfig?: ThemeConfig;
  /** Called when the config changes, with the new config. */
  readonly onConfigChange?: (config: ThemeConfig) => void;
  /** Controlled preview scheme. */
  readonly previewScheme?: PreviewScheme;
  /** Starting preview scheme when uncontrolled; default `page`. */
  readonly defaultPreviewScheme?: PreviewScheme;
  /** Called when the preview scheme changes, with the new scheme. */
  readonly onPreviewSchemeChange?: (scheme: PreviewScheme) => void;
  /** Export formats; default {@link DEFAULT_EXPORTERS}. Add one to offer SCSS, Style Dictionary, … */
  readonly exporters?: readonly ThemeExporter[];
  /** Config → theme; default {@link buildTheme}. Keep it referentially stable (module scope or useCallback). */
  readonly generate?: ThemeGenerator;
  /** Copy / Download; default {@link browserExportActions}. */
  readonly actions?: ExportActions;
}
/** The designer's state with no markup: config (controlled or not), the generated theme, the exporters. */
export declare function useThemeDesigner(options?: ThemeDesignerOptions): ThemeDesignerState;
/**
 * Where a {@link DirectionProvider} writes `dir`: `wrapper` renders a `<div dir>` around its
 * children (a subtree flips, the page does not); `document` sets it on `<html>` for the provider's
 * lifetime and restores the previous value after; `none` only provides the value through context
 * (the host renders `dir` itself, e.g. on <html> from the server).
 */
export declare const DIRECTION_TARGETS: readonly ["wrapper", "document", "none"];
/** One of {@link DIRECTION_TARGETS}: where a {@link DirectionProvider} writes `dir`. */
export type DirectionTarget = (typeof DIRECTION_TARGETS)[number];
export interface DirectionState {
  /** The current reading direction. */
  readonly dir: Direction;
  /** Sets the reading direction. */
  readonly setDir: (dir: Direction) => void;
  /** Switches ltr ⇄ rtl. */
  readonly toggle: () => void;
}
export interface DirectionProviderProps {
  /** Controlled direction. */
  readonly dir?: Direction;
  /** Starting direction when uncontrolled; `directionForLocale(locale)` picks one from a locale. @default "ltr" */
  readonly defaultDir?: Direction;
  /** Called when the direction changes, with the new direction. */
  readonly onDirChange?: (dir: Direction) => void;
  /** Where `dir` lands. @default "wrapper" */
  readonly target?: DirectionTarget;
  /** The wrapper's class and style (`target="wrapper"` only). */
  readonly className?: string;
  /** Inline styles for the wrapper (`target="wrapper"` only). */
  readonly style?: CSSProperties;
  /** The subtree that takes the direction. */
  readonly children?: ReactNode;
}
/**
 * Owns the reading direction for a subtree and feeds the direction contexts below it, so the parts
 * inside (Slider, Tabs, Menu, ScrollArea) flip their keyboard and layout logic as well as their CSS.
 * It writes into `@kitora/primitives`' DirectionProvider, which every part reads. Controlled (`dir`) or
 * not (`defaultDir`); `useDirection()` reads it below.
 */
export declare function DirectionProvider({ dir: dirProp, defaultDir, onDirChange, target, className, style, children }: DirectionProviderProps): import("react/jsx-runtime").JSX.Element;
/** The nearest provider's state and setters, or `null` outside one. */
export declare function useOptionalDirectionState(): DirectionState | null;
/** The nearest provider's state and setters; throws outside a {@link DirectionProvider}. */
export declare function useDirectionState(): DirectionState;
/**
 * The reading direction here: the nearest {@link DirectionProvider}'s; outside one, the nearest
 * `dir` attribute above `ref` (or on `<html>` without a ref), kept live; `ltr` on the server.
 */
export declare function useDirection(ref?: RefObject<Element | null>): Direction;
//#endregion
export { ParsedSavedLanguages, SAVED_LANGUAGES_SUFFIX, SavedLanguages, SavedLanguagesOptions, SavedLanguagesProvider, parseSavedLanguages, savedLanguageProblems, useOptionalSavedLanguages, useSavedLanguages };