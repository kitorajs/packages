//#region src/core/styles.ts
/** OpenFreeMap's keyless vector styles: Positron (quiet light) and Dark. */
const OPENFREEMAP_STYLES = {
	light: "https://tiles.openfreemap.org/styles/positron",
	dark: "https://tiles.openfreemap.org/styles/dark"
};
/** OpenFreeMap's colourful "Liberty" style, for maps where the basemap is the point (a store locator). */
const OPENFREEMAP_LIBERTY = "https://tiles.openfreemap.org/styles/liberty";
const isPair = (styles) => typeof styles === "object" && styles !== null && "light" in styles && "dark" in styles;
/** The style to load for `scheme`. */
function styleFor(styles, scheme) {
	return isPair(styles) ? styles[scheme] : styles;
}
//#endregion
export { OPENFREEMAP_LIBERTY, OPENFREEMAP_STYLES, styleFor };
