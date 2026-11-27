import { AvatarPalette, ClipboardAdapter, DisplayFormatters, Highlighter } from "../core/adapters.js";
import { ReactNode } from "react";
//#region src/react/adapters.d.ts
/** The seams every display component reads: highlighter, clipboard, formatters and avatar palette. Set them with `DisplayProvider`. */
export interface DisplayAdapters {
  /** Turns code into coloured lines for every code display. */
  readonly highlighter: Highlighter;
  /** Writes copied text; copy buttons go through it. */
  readonly clipboard: ClipboardAdapter;
  /** Formats numbers, byte sizes, dates and relative times. */
  readonly formatters: DisplayFormatters;
  /** Picks an avatar's colours from a name. */
  readonly avatarPalette: AvatarPalette;
}
/** The defaults: the built-in highlighter, the async Clipboard API, `Intl` in the runtime locale, a hue per name. */
export declare const DEFAULT_DISPLAY_ADAPTERS: DisplayAdapters;
export interface DisplayProviderProps {
  /** Seams to replace; a nested provider overrides only the keys it names. */
  readonly adapters?: Partial<DisplayAdapters>;
  /** Shorthand for `formatters: intlFormatters(locale)` when `adapters.formatters` is not given. */
  readonly locale?: string;
  /** The display components that use these adapters. */
  readonly children: ReactNode;
}
/** Swaps display adapters (or just the locale) for every display component below it; keys it does not name come from the parent provider or the defaults. */
export declare function DisplayProvider({ adapters, locale, children }: DisplayProviderProps): import("react/jsx-runtime").JSX.Element;
/**
 * The adapters in effect here (the defaults when there is no provider). The default formatters format in the locale a
 * `DisplayProvider` chose, else the runtime's, and in the system's time zone; under a `HydrationDefaultsProvider` the
 * server render and the hydration pass use its locale and time zone instead, so a prerendered page matches.
 */
export declare function useDisplayAdapters(): DisplayAdapters;
/** Sets the highlighter for every code display below it, in every kit (shorthand for `DisplayProvider adapters={{ highlighter }}`). */
export declare function HighlighterProvider({ highlighter, children }: {
  /** The highlighter for every code display below. */
  readonly highlighter: Highlighter;
  /** The content whose code displays use it. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The highlighter in scope: the nearest provider's, else the built-in highlighter. */
export declare function useHighlighter(): Highlighter;
//#endregion