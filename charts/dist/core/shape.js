//#region src/core/shape.ts
/** Every curve, for pickers and validation. */
const CURVES = [
	"linear",
	"monotone",
	"step"
];
/** One SVG path for a polyline; each run of non-null points becomes its own subpath, so gaps stay gaps. */
function linePath(points, curve = "linear") {
	return segments(points).map((run) => `M${fmt(run[0].x)},${fmt(run[0].y)}${curveTo(run, curve)}`).join("");
}
/**
* A closed area between a top line and a baseline; `bottom` is per point (a stacked area's lower edge)
* and must have the same length as `top`. A null in either breaks the area.
*/
function areaPath(top, bottom, curve = "linear") {
	return segments(top.map((t, i) => {
		const b = bottom[i];
		return t && b ? {
			top: t,
			bottom: b
		} : null;
	})).map((run) => {
		const upper = run.map((p) => p.top);
		const lower = run.map((p) => p.bottom).toReversed();
		return `M${fmt(upper[0].x)},${fmt(upper[0].y)}${curveTo(upper, curve)}L${fmt(lower[0].x)},${fmt(lower[0].y)}${curveTo(lower, curve)}Z`;
	}).join("");
}
/** Splits a list at its nulls into runs of at least one item. */
function segments(items) {
	const runs = [];
	let run = [];
	for (const item of items) if (item === null) {
		if (run.length) runs.push(run);
		run = [];
	} else run.push(item);
	if (run.length) runs.push(run);
	return runs;
}
/** The path commands after the initial M for a run of points. */
function curveTo(run, curve) {
	if (run.length < 2) return "";
	if (curve === "step") {
		let d = "";
		for (let i = 1; i < run.length; i++) {
			const mid = (run[i - 1].x + run[i].x) / 2;
			d += `H${fmt(mid)}V${fmt(run[i].y)}H${fmt(run[i].x)}`;
		}
		return d;
	}
	if (curve === "linear" || run.length < 3) return run.slice(1).map((p) => `L${fmt(p.x)},${fmt(p.y)}`).join("");
	return monotoneTo(run);
}
/**
* Monotone cubic interpolation (Fritsch–Carlson, as in d3.curveMonotoneX): tangents are limited so the
* curve is monotone wherever the data is, which means it never invents a peak or trough between samples.
*/
function monotoneTo(run) {
	const n = run.length;
	const slopes = [];
	for (let i = 0; i < n - 1; i++) {
		const dx = run[i + 1].x - run[i].x;
		slopes.push(dx === 0 ? 0 : (run[i + 1].y - run[i].y) / dx);
	}
	const tangents = Array.from({ length: n }, () => 0);
	tangents[0] = slopes[0];
	tangents[n - 1] = slopes[n - 2];
	for (let i = 1; i < n - 1; i++) {
		const a = slopes[i - 1];
		const b = slopes[i];
		tangents[i] = a * b <= 0 ? 0 : 2 * a * b / (a + b);
	}
	let d = "";
	for (let i = 0; i < n - 1; i++) {
		const p0 = run[i];
		const p1 = run[i + 1];
		const h = (p1.x - p0.x) / 3;
		d += `C${fmt(p0.x + h)},${fmt(p0.y + h * tangents[i])},${fmt(p1.x - h)},${fmt(p1.y - h * tangents[i + 1])},${fmt(p1.x)},${fmt(p1.y)}`;
	}
	return d;
}
/**
* Lays values around a circle in input order (callers sort when they want largest first). Negative and
* non-finite values count as zero: a pie cannot show them, and silently flipping them would lie.
*/
function pieLayout(values, padAngle = 0) {
	const clean = values.map((v) => Number.isFinite(v) && v > 0 ? v : 0);
	const total = clean.reduce((sum, v) => sum + v, 0);
	const visible = clean.filter((v) => v > 0).length;
	const pad = visible > 1 ? Math.min(padAngle, Math.PI * 2 / visible / 4) : 0;
	const available = Math.PI * 2 - pad * visible;
	let angle = 0;
	return clean.map((value, index) => {
		const fraction = total === 0 ? 0 : value / total;
		const sweep = fraction * available;
		const slice = {
			index,
			value: values[index],
			startAngle: angle,
			endAngle: angle + sweep,
			fraction
		};
		angle += sweep + (value > 0 ? pad : 0);
		return slice;
	});
}
/**
* An annular sector path centred on the origin. `inner` 0 draws a pie wedge; angles are radians clockwise
* from 12 o'clock. A full circle is drawn as two half arcs, since one SVG arc cannot close on itself.
*/
function arcPath(inner, outer, startAngle, endAngle) {
	const sweep = endAngle - startAngle;
	if (sweep <= 0 || outer <= 0) return "";
	if (sweep >= Math.PI * 2 - 1e-6) {
		const ring = `M0,${fmt(-outer)}A${fmt(outer)},${fmt(outer)},0,1,1,0,${fmt(outer)}A${fmt(outer)},${fmt(outer)},0,1,1,0,${fmt(-outer)}Z`;
		return inner > 0 ? `${ring}M0,${fmt(-inner)}A${fmt(inner)},${fmt(inner)},0,1,0,0,${fmt(inner)}A${fmt(inner)},${fmt(inner)},0,1,0,0,${fmt(-inner)}Z` : ring;
	}
	const large = sweep > Math.PI ? 1 : 0;
	const [ox0, oy0] = polar(outer, startAngle);
	const [ox1, oy1] = polar(outer, endAngle);
	if (inner <= 0) return `M0,0L${fmt(ox0)},${fmt(oy0)}A${fmt(outer)},${fmt(outer)},0,${large},1,${fmt(ox1)},${fmt(oy1)}Z`;
	const [ix1, iy1] = polar(inner, endAngle);
	const [ix0, iy0] = polar(inner, startAngle);
	return `M${fmt(ox0)},${fmt(oy0)}A${fmt(outer)},${fmt(outer)},0,${large},1,${fmt(ox1)},${fmt(oy1)}L${fmt(ix1)},${fmt(iy1)}A${fmt(inner)},${fmt(inner)},0,${large},0,${fmt(ix0)},${fmt(iy0)}Z`;
}
/**
* The one arc drawing behind feedback's `CircularProgress` and `Meter.Ring` and the charts kit's `GaugeChart`: a circle of
* radius `(size - thickness) / 2` centred in a `size` box, painted from `startAngle` by a dash of the arc's length offset by
* the unpainted share. A full sweep gives exactly the circle and dash those rings have always drawn (`strokeDasharray` = 2πr,
* `strokeDashoffset` = 2πr × (1 − fraction)); a partial sweep (a 240° dial) uses the same radius rule, caps and dash.
* A reversed sweep (end before start) is treated as empty.
*/
function arcGeometry({ size, thickness, startAngle = 0, endAngle = Math.PI * 2, fraction = 1 }) {
	const r = (size - thickness) / 2;
	const sweep = Math.min(Math.PI * 2, Math.max(0, endAngle - startAngle));
	const length = sweep >= Math.PI * 2 ? 2 * Math.PI * r : r * sweep;
	const share = Number.isNaN(fraction) ? 0 : Math.min(1, Math.max(0, fraction));
	const c = size / 2;
	return {
		cx: c,
		cy: c,
		r,
		strokeWidth: thickness,
		length,
		d: arcStroke(c, r, startAngle, sweep),
		dash: {
			strokeLinecap: "round",
			strokeDasharray: length,
			strokeDashoffset: length * (1 - share)
		}
	};
}
/** An open stroked arc around `(c, c)`; a full ring is two half arcs (one SVG arc cannot close on itself). */
function arcStroke(c, r, startAngle, sweep) {
	if (sweep <= 0 || r <= 0) return "";
	const at = (angle) => {
		const [x, y] = polar(r, angle);
		return `${fmt(c + x)},${fmt(c + y)}`;
	};
	const arc = (large, to) => `A${fmt(r)},${fmt(r)},0,${large},1,${at(to)}`;
	if (sweep >= Math.PI * 2) return `M${at(startAngle)}${arc(1, startAngle + Math.PI)}${arc(1, startAngle + Math.PI * 2)}`;
	return `M${at(startAngle)}${arc(sweep > Math.PI ? 1 : 0, startAngle + sweep)}`;
}
/** A point at `radius` and `angle` (radians clockwise from 12 o'clock), in SVG coordinates (y down). */
function polar(radius, angle) {
	return [radius * Math.sin(angle), -radius * Math.cos(angle)];
}
/** Two decimals is sub-pixel at any zoom and keeps path strings short. */
function fmt(n) {
	return String(Math.round(n * 100) / 100);
}
/**
* A bar rectangle with its two corners at `end` rounded by `radius` (clamped to fit), so bars read as
* anchored to the baseline and rounded only where the value ends.
*/
function barPath(x, y, width, height, radius, end) {
	if (width <= 0 || height <= 0) return "";
	const r = end === "none" ? 0 : Math.max(0, Math.min(radius, end === "top" || end === "bottom" ? Math.min(width / 2, height) : Math.min(height / 2, width)));
	const x1 = x + width;
	const y1 = y + height;
	if (r === 0) return `M${fmt(x)},${fmt(y)}H${fmt(x1)}V${fmt(y1)}H${fmt(x)}Z`;
	const arc = (tx, ty) => `A${fmt(r)},${fmt(r)},0,0,1,${fmt(tx)},${fmt(ty)}`;
	switch (end) {
		case "top": return `M${fmt(x)},${fmt(y1)}V${fmt(y + r)}${arc(x + r, y)}H${fmt(x1 - r)}${arc(x1, y + r)}V${fmt(y1)}Z`;
		case "bottom": return `M${fmt(x)},${fmt(y)}H${fmt(x1)}V${fmt(y1 - r)}${arc(x1 - r, y1)}H${fmt(x + r)}${arc(x, y1 - r)}Z`;
		case "right": return `M${fmt(x)},${fmt(y)}H${fmt(x1 - r)}${arc(x1, y + r)}V${fmt(y1 - r)}${arc(x1 - r, y1)}H${fmt(x)}Z`;
		default: return `M${fmt(x1)},${fmt(y)}V${fmt(y1)}H${fmt(x + r)}${arc(x, y1 - r)}V${fmt(y + r)}${arc(x + r, y)}Z`;
	}
}
//#endregion
export { CURVES, arcGeometry, arcPath, areaPath, barPath, linePath, pieLayout, polar };
