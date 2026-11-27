//#region src/dom/files.ts
/** Rasterise an SVG document to a PNG blob at `scale` × its intrinsic size (2 = retina). */
async function svgToPng(svg, options = {}) {
	const scale = options.scale ?? 2;
	const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
	try {
		const img = new Image();
		img.decoding = "async";
		const loaded = new Promise((resolve, reject) => {
			img.addEventListener("load", () => resolve(), { once: true });
			img.addEventListener("error", () => reject(/* @__PURE__ */ new Error("the SVG could not be rasterised")), { once: true });
		});
		img.src = url;
		await loaded;
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
		canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("no 2D canvas available");
		if (options.background) {
			ctx.fillStyle = options.background;
			ctx.fillRect(0, 0, canvas.width, canvas.height);
		}
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
		return await new Promise((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("PNG encoding failed")), "image/png"));
	} finally {
		URL.revokeObjectURL(url);
	}
}
/** Offer `blob` as a download named `filename`. */
function downloadBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.rel = "noopener";
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}
/** Save `text` as a download named `filename`, with MIME `type`. */
const downloadText = (text, filename, type = "application/json") => downloadBlob(new Blob([text], { type }), filename);
/** Let the user pick one file; resolves null when the picker is dismissed. */
function pickFile(accept) {
	return new Promise((resolve) => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = accept;
		input.addEventListener("change", () => resolve(input.files?.[0] ?? null), { once: true });
		input.addEventListener("cancel", () => resolve(null), { once: true });
		input.click();
	});
}
/** The default `BoardFiles`: canvas rasterising, download links and the native file picker. */
const browserBoardFiles = {
	rasterize: (svg, options) => svgToPng(svg, options),
	save: downloadBlob,
	pick: pickFile
};
//#endregion
export { browserBoardFiles, downloadBlob, downloadText, pickFile, svgToPng };
