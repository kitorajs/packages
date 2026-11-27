import { useIsClient } from "../react/hooks.js";
import "../react/index.js";
//#region src/fields/color-scheme.d.ts
/** Colour schemes a third-party surface can be told to use. Canonical list. */
export declare const COLOR_SCHEMES: readonly ["light", "dark"];
/** A colour scheme from `COLOR_SCHEMES`: `"light"` or `"dark"`. */
export type ColorScheme = (typeof COLOR_SCHEMES)[number];
/** The class on <html> that switches Tailwind's `dark:` variant on. */
export declare const DARK_CLASS = "dark";
/** The current colour scheme, re-rendering when the `dark` class on <html> toggles. */
export declare function useColorScheme(): ColorScheme;
//#endregion
export { useIsClient };