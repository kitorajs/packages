import { arcGeometry } from "./shape.js";
//#region src/core/gauge.ts
const TAU = Math.PI * 2;
/** The y extent (top, bottom) of a sweep on the unit circle, y down: the end points and any of 12 / 6 o'clock inside it. */
function sweepExtent(startAngle, endAngle) {
	const sweep = Math.min(TAU, Math.max(0, endAngle - startAngle));
	const ys = [-Math.cos(startAngle), -Math.cos(startAngle + sweep)];
	for (const [angle, y] of [[0, -1], [Math.PI, 1]]) if (angle + Math.ceil((startAngle - angle) / TAU) * TAU <= startAngle + sweep) ys.push(y);
	return {
		top: Math.min(...ys),
		bottom: Math.max(...ys)
	};
}
/** The bands, clamped to min..max and sorted by `to`; a band past the maximum stops there, one at or below the start is dropped. */
function bandsOf(segments, min, max, span, options) {
	const sorted = segments.filter((s) => Number.isFinite(s.to)).toSorted((a, b) => a.to - b.to);
	const bands = [];
	let from = min;
	for (const [i, s] of sorted.entries()) {
		const to = Math.min(max, s.to);
		if (to <= from) continue;
		const a0 = options.startAngle + (from - min) / span * (options.endAngle - options.startAngle);
		const a1 = options.startAngle + (to - min) / span * (options.endAngle - options.startAngle);
		bands.push({
			key: `band-${i}`,
			from,
			to,
			color: s.color,
			label: s.label,
			d: arcGeometry({
				size: options.size,
				thickness: options.thickness,
				startAngle: a0,
				endAngle: a1
			}).d
		});
		from = to;
	}
	return bands;
}
/** The gauge's geometry: the value clamped into min..max, the shared arc with that share painted, the bands and the trimmed box. */
function layoutGauge(options) {
	const { min, size, thickness } = options;
	const max = options.max > min ? options.max : min + 1;
	const span = max - min;
	const value = Number.isFinite(options.value) ? options.value : min;
	const clamped = Math.min(max, Math.max(min, value));
	const fraction = (clamped - min) / span;
	const arc = arcGeometry({
		size,
		thickness,
		startAngle: options.startAngle,
		endAngle: options.endAngle,
		fraction
	});
	const bands = bandsOf(options.segments ?? [], min, max, span, options);
	const hit = bands.findIndex((b) => clamped <= b.to);
	const bandIndex = hit >= 0 ? hit : bands.length - 1;
	const extent = sweepExtent(options.startAngle, options.endAngle);
	const top = arc.cy + extent.top * arc.r - thickness / 2;
	const bottom = arc.cy + extent.bottom * arc.r + thickness / 2;
	return {
		clamped,
		fraction,
		arc,
		bands,
		bandIndex,
		height: Math.max(0, bottom - top),
		offsetY: Math.max(0, top)
	};
}
//#endregion
export { layoutGauge, sweepExtent };
