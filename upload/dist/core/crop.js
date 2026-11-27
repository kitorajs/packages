//#region src/core/crop.ts
/** The view a freshly loaded image starts with. */
const INITIAL_VIEW = {
	zoom: 1,
	rotation: 0,
	offset: {
		x: 0,
		y: 0
	}
};
/** Highest zoom the cropper allows over the covering scale. */
const MAX_ZOOM = 5;
/** The presets the cropper shows by default. */
const ASPECT_PRESETS = [
	{
		id: "original",
		label: "Original",
		ratio: void 0
	},
	{
		id: "1:1",
		label: "1:1",
		ratio: 1
	},
	{
		id: "4:3",
		label: "4:3",
		ratio: 4 / 3
	},
	{
		id: "3:2",
		label: "3:2",
		ratio: 3 / 2
	},
	{
		id: "16:9",
		label: "16:9",
		ratio: 16 / 9
	},
	{
		id: "4:5",
		label: "4:5",
		ratio: 4 / 5
	},
	{
		id: "9:16",
		label: "9:16",
		ratio: 9 / 16
	}
];
const rad = (deg) => deg * Math.PI / 180;
/** The largest frame of `ratio` that fits `bounds` (minus `padding` on every side). */
function fitFrame(bounds, ratio, padding = 0) {
	const w = Math.max(1, bounds.width - padding * 2);
	const h = Math.max(1, bounds.height - padding * 2);
	return w / h > ratio ? {
		width: h * ratio,
		height: h
	} : {
		width: w,
		height: w / ratio
	};
}
/** The frame's bounding box once rotated into the image's axes. */
function rotatedFrame(frame, rotation) {
	const c = Math.abs(Math.cos(rad(rotation)));
	const s = Math.abs(Math.sin(rad(rotation)));
	return {
		width: frame.width * c + frame.height * s,
		height: frame.width * s + frame.height * c
	};
}
/** Image pixels → frame pixels at zoom 1: the smallest scale where the image covers the frame. */
function coverScale(image, frame, rotation) {
	const box = rotatedFrame(frame, rotation);
	return Math.max(box.width / image.width, box.height / image.height);
}
/** Total image → frame scale for a view. */
function viewScale(image, frame, view) {
	return coverScale(image, frame, view.rotation) * view.zoom;
}
function rotate(p, deg) {
	const c = Math.cos(rad(deg));
	const s = Math.sin(rad(deg));
	return {
		x: p.x * c - p.y * s,
		y: p.x * s + p.y * c
	};
}
/**
* Clamps zoom to [1, MAX_ZOOM] and the pan so the image still covers the
* frame. The pan limit is worked out in the image's own axes (where the
* image is an axis-aligned rectangle), then turned back.
*/
function clampView(image, frame, view) {
	const zoom = Math.min(5, Math.max(1, view.zoom));
	const scale = coverScale(image, frame, view.rotation) * zoom;
	const box = rotatedFrame(frame, view.rotation);
	const maxX = Math.max(0, (image.width * scale - box.width) / 2);
	const maxY = Math.max(0, (image.height * scale - box.height) / 2);
	const local = rotate(view.offset, -view.rotation);
	const offset = rotate({
		x: Math.min(maxX, Math.max(-maxX, local.x)),
		y: Math.min(maxY, Math.max(-maxY, local.y))
	}, view.rotation);
	return {
		zoom,
		rotation: view.rotation,
		offset: {
			x: round(offset.x),
			y: round(offset.y)
		}
	};
}
function round(n) {
	return Math.round(n * 1e3) / 1e3;
}
/**
* Zooms about a point (the pointer, in frame pixels from the frame centre) so
* the image pixel under it stays put, then clamps.
*/
function zoomAt(image, frame, view, nextZoom, focus) {
	const zoom = Math.min(5, Math.max(1, nextZoom));
	const k = zoom / view.zoom;
	const offset = {
		x: focus.x - (focus.x - view.offset.x) * k,
		y: focus.y - (focus.y - view.offset.y) * k
	};
	return clampView(image, frame, {
		...view,
		zoom,
		offset
	});
}
/** What a server needs to reproduce the crop from the original file. */
function cropArea(image, frame, view) {
	const scale = viewScale(image, frame, view);
	const local = rotate(view.offset, -view.rotation);
	return {
		centerX: round(image.width / 2 - local.x / scale),
		centerY: round(image.height / 2 - local.y / scale),
		width: round(frame.width / scale),
		height: round(frame.height / scale),
		rotation: view.rotation
	};
}
/**
* Draws the cropped result into an `output` sized canvas with the same
* transform the screen used, so what you saw is what you get.
*/
function drawCrop(ctx, source, image, frame, view, output, background) {
	const k = output.width / frame.width;
	ctx.save();
	if (background) {
		ctx.fillStyle = background;
		ctx.fillRect(0, 0, output.width, output.height);
	}
	ctx.translate(output.width / 2 + view.offset.x * k, output.height / 2 + view.offset.y * k);
	ctx.rotate(rad(view.rotation));
	const s = viewScale(image, frame, view) * k;
	ctx.scale(s, s);
	ctx.drawImage(source, -image.width / 2, -image.height / 2);
	ctx.restore();
}
//#endregion
export { ASPECT_PRESETS, INITIAL_VIEW, MAX_ZOOM, clampView, coverScale, cropArea, drawCrop, fitFrame, viewScale, zoomAt };
