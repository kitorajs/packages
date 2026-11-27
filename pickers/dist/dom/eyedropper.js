//#region src/dom/eyedropper.ts
function isConstructor(v) {
	return typeof v === "function";
}
/** The browser's `EyeDropper` constructor, or null where it does not exist (Firefox, Safari, SSR). */
function getEyeDropper() {
	if (typeof window === "undefined") return null;
	const ctor = Reflect.get(window, "EyeDropper");
	return isConstructor(ctor) ? ctor : null;
}
/** Samples a pixel from anywhere on screen; resolves null when the user presses Escape. */
const browserEyeDropper = {
	isSupported: () => getEyeDropper() !== null,
	sample: async (signal) => {
		const Ctor = getEyeDropper();
		if (!Ctor) return null;
		try {
			const { sRGBHex } = await new Ctor().open({ signal });
			return sRGBHex;
		} catch {
			return null;
		}
	}
};
//#endregion
export { browserEyeDropper };
