//#region src/core/styles.d.ts
/** A light/dark colour scheme. */
export type ColorScheme = "light" | "dark";
/** One style for both schemes, or one per scheme. `S` is the engine's style type (a URL string by default). */
export type MapStyles<S = string> = S | {
  readonly light: S;
  readonly dark: S;
};
/** OpenFreeMap's keyless vector styles: Positron (quiet light) and Dark. */
export declare const OPENFREEMAP_STYLES: {
  readonly light: "https://tiles.openfreemap.org/styles/positron";
  readonly dark: "https://tiles.openfreemap.org/styles/dark";
};
/** OpenFreeMap's colourful "Liberty" style, for maps where the basemap is the point (a store locator). */
export declare const OPENFREEMAP_LIBERTY = "https://tiles.openfreemap.org/styles/liberty";
/** The style to load for `scheme`. */
export declare function styleFor<S>(styles: MapStyles<S>, scheme: ColorScheme): S;
//#endregion