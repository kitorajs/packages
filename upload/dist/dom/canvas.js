import { cropArea, drawCrop } from "../core/crop.js";
//#region src/dom/canvas.ts
/** Largest export side when none is given, so a huge photo does not allocate a giant canvas. */
const MAX_EXPORT = 4096;
/** Draws `source` cropped as `view` under a `frame` and encodes it. Rejects when canvas 2D or encoding is unavailable. */
function renderCrop(source, image, frame, view, options = {}) {
	return new Promise((resolve, reject) => {
		const natural = cropArea(image, frame, view).width;
		const width = Math.round(Math.min(MAX_EXPORT, options.width ?? natural));
		const output = {
			width,
			height: Math.round(width / (frame.width / frame.height))
		};
		const canvas = document.createElement("canvas");
		canvas.width = output.width;
		canvas.height = output.height;
		const ctx = canvas.getContext("2d");
		if (!ctx) {
			reject(/* @__PURE__ */ new Error("Canvas 2D is not available"));
			return;
		}
		ctx.imageSmoothingQuality = "high";
		drawCrop(ctx, source, image, frame, view, output, options.background);
		canvas.toBlob((blob) => blob ? resolve(blob) : reject(/* @__PURE__ */ new Error("Could not encode the image")), options.type ?? "image/png", options.quality);
	});
}
//#endregion
export { MAX_EXPORT, renderCrop };
