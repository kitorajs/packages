//#region src/dom/index.ts
/** Default loader: `maplibre-gl` and its CSS, fetched on first use (the browser caches the module after). */
const loadMapLibre = async () => {
	const [engine] = await Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]);
	return engine;
};
/** Can this browser draw a WebGL map? False on the server, in old browsers and with GPU access blocked. */
function supportsWebGL() {
	if (typeof document === "undefined") return false;
	try {
		const canvas = document.createElement("canvas");
		return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
	} catch {
		return false;
	}
}
/** Class on `<html>` that marks dark mode (Tailwind's `dark` variant convention). */
const DARK_CLASS = "dark";
/** The page's colour scheme right now: the `dark` class on `<html>`. Light on the server. */
function readColorScheme() {
	if (typeof document === "undefined") return "light";
	return document.documentElement.classList.contains("dark") ? "dark" : "light";
}
/** Call `onChange` whenever the page flips scheme; returns the unsubscribe. */
function observeColorScheme(onChange) {
	if (typeof MutationObserver === "undefined" || typeof document === "undefined") return () => {};
	let last = readColorScheme();
	const mo = new MutationObserver(() => {
		const next = readColorScheme();
		if (next !== last) {
			last = next;
			onChange(next);
		}
	});
	mo.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class"]
	});
	return () => mo.disconnect();
}
//#endregion
export { DARK_CLASS, loadMapLibre, observeColorScheme, readColorScheme, supportsWebGL };
