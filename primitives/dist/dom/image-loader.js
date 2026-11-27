//#region src/dom/image-loader.ts
/**
* Start loading `src` and call `onEvent` with `load`, `error`, or `complete` (an already-cached image is
* complete before any event fires). Returns a function that stops reporting (a later load is dropped).
*/
function loadImage(src, options, onEvent) {
	let active = true;
	const image = new window.Image();
	image.addEventListener("load", () => {
		if (active) onEvent({ type: "load" });
	});
	image.addEventListener("error", () => {
		if (active) onEvent({ type: "error" });
	});
	if (options.referrerPolicy) image.referrerPolicy = options.referrerPolicy;
	image.crossOrigin = options.crossOrigin ?? null;
	image.src = src;
	if (image.complete) onEvent({
		type: "complete",
		naturalWidth: image.naturalWidth
	});
	return () => {
		active = false;
	};
}
//#endregion
export { loadImage };
