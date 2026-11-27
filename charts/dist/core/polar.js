import { clamp, linearScale, niceDomain, niceTicks } from "./scale.js";
import { arcPath, linePath, polar } from "./shape.js";
import "./measure.js";
//#region src/core/polar.ts
const TAU = Math.PI * 2;
/**
* The angle of each of `count` categories, evenly around `startAngle`..`endAngle`. A full turn (the default, from 12
* o'clock) puts them `turn / count` apart, so the last does not land on the first; a partial sweep puts the first at the
* start and the last at the end.
*/
function polarAngles(count, startAngle = 0, endAngle = startAngle + TAU) {
	if (count <= 0) return [];
	const sweep = endAngle - startAngle;
	const step = Math.abs(sweep) >= TAU - 1e-9 ? sweep / count : count > 1 ? sweep / (count - 1) : 0;
	return Array.from({ length: count }, (_, i) => startAngle + i * step);
}
/**
* The radial value scale: `domain` when given, otherwise a nice `0..max` (or `min..max` when values go below zero), with
* `rings` evenly spaced grid values when given and nice ticks otherwise. The centre is the domain's start.
*/
function radialScale(values, radius, options = {}) {
	const finiteValues = values.filter(Number.isFinite);
	const max = finiteValues.length ? Math.max(...finiteValues) : 0;
	const min = finiteValues.length ? Math.min(...finiteValues) : 0;
	const domain = options.domain ? [options.domain[0], options.domain[1]] : niceDomain(Math.min(0, min), max);
	const rings = options.rings !== void 0 ? Math.max(1, Math.round(options.rings)) : void 0;
	const ticks = rings !== void 0 ? Array.from({ length: rings }, (_, i) => domain[0] + (i + 1) * (domain[1] - domain[0]) / rings) : niceTicks(domain[0], domain[1], 4).filter((t) => t > domain[0]);
	return {
		scale: linearScale(domain, [0, Math.max(0, radius)]),
		domain,
		ticks
	};
}
/** Every grid shape, for pickers and validation. */
const POLAR_GRID_SHAPES = ["polygon", "circle"];
/** A grid ring (centred on the origin) as a closed path. A polygon needs at least three angles; fewer falls back to a circle. */
function gridRingPath(r, angles, shape) {
	if (r <= 0) return "";
	if (shape === "polygon" && angles.length >= 3) return `${linePath(angles.map((a) => toPoint(r, a)))}Z`;
	return arcPath(0, r, 0, TAU);
}
/** The anchor of a label for `angle` at `radius` from the centre, for text `fontSize` px tall. */
function angleLabelAnchor(angle, radius, fontSize = 11) {
	const [x, y] = polar(radius, angle);
	const sin = Math.sin(angle);
	const cos = Math.cos(angle);
	const textAnchor = Math.abs(sin) < .1 ? "middle" : sin > 0 ? "start" : "end";
	const dy = cos > .1 ? -2 : cos < -.1 ? fontSize * .8 : fontSize * .35;
	return {
		x: round(x),
		y: round(y),
		textAnchor,
		dy
	};
}
/** The points of one series: each value at its category's angle, a missing value (null, NaN) at the centre. */
function radarPoints(values, angles, scale) {
	const radius = Math.max(scale.range[0], scale.range[1]);
	return angles.map((angle, i) => {
		const v = values[i];
		const value = v === null || v === void 0 || !Number.isFinite(v) ? null : v;
		const [x, y] = value === null ? [0, 0] : polar(clamp(scale(value), 0, radius), angle);
		return {
			x: round(x),
			y: round(y),
			value,
			missing: value === null
		};
	});
}
/** A closed path through a series' points (the radar shape); empty with no points. */
function radarPath(points) {
	return points.length ? `${linePath(points)}Z` : "";
}
/** The smallest angular distance between two angles, 0..π. */
function angleDistance(a, b) {
	const d = Math.abs(((a - b) % TAU + TAU) % TAU);
	return Math.min(d, TAU - d);
}
/** The angle of a point relative to the centre, clockwise from 12 o'clock, 0..2π. */
function pointAngle(x, y) {
	return (Math.atan2(x, -y) + TAU) % TAU;
}
/** The index of the category whose spoke is nearest a point (relative to the centre), or null beyond `maxRadius` or with no categories. */
function nearestSpoke(x, y, angles, maxRadius) {
	if (!angles.length || Math.hypot(x, y) > maxRadius) return null;
	const angle = pointAngle(x, y);
	let best = 0;
	for (let i = 1; i < angles.length; i++) if (angleDistance(angle, angles[i]) < angleDistance(angle, angles[best])) best = i;
	return best;
}
/** Shortens `label` with an ellipsis until `measure` says it fits `maxWidth`; returns it whole when it fits, "…" at worst. */
function truncateLabel(label, maxWidth, measure) {
	if (measure.labelWidth([label]) <= maxWidth) return label;
	const chars = Array.from(label);
	for (let n = chars.length - 1; n > 0; n--) {
		const candidate = `${chars.slice(0, n).join("").trimEnd()}…`;
		if (measure.labelWidth([candidate]) <= maxWidth) return candidate;
	}
	return "…";
}
/** The word a missing value reads as in the readout and the table. */
const MISSING_TEXT = "missing";
function finiteOrNull(value) {
	return value === null || value === void 0 || !Number.isFinite(value) ? null : value;
}
/** Categories, series values, the table (categories as rows, series as columns), the summary and the legend. */
function buildPolarModel(options, hidden, adapters) {
	const { data, axis, title } = options;
	const formatValue = options.formatValue ?? adapters.formats.number;
	const categories = data.map(axis);
	const series = options.series.map((def, index) => ({
		def,
		key: def.key,
		label: def.label,
		color: def.color ?? adapters.palette.series(index),
		index,
		hidden: hidden.has(def.key),
		values: data.map((row) => finiteOrNull(def.value(row)))
	}));
	const visible = series.filter((s) => !s.hidden);
	const values = series.flatMap((s) => s.values.filter((v) => v !== null));
	const cell = (v) => v === null ? MISSING_TEXT : formatValue(v);
	const table = {
		columns: ["", ...series.map((s) => s.label)],
		rows: categories.map((c, i) => [c, ...series.map((s) => cell(s.values[i]))])
	};
	const legendItems = series.map((s) => ({
		key: s.key,
		label: s.label,
		color: s.color,
		hidden: s.hidden,
		mark: "square"
	}));
	return {
		rows: data,
		categories,
		series,
		visible,
		values,
		formatValue,
		table,
		summary: summarisePolar(title, categories, visible, formatValue),
		legendItems,
		domain: options.domain
	};
}
/** "Skills. 6 axes. Model A: highest Speed 9, lowest Price 3. …" for up to four series. */
function summarisePolar(title, categories, series, format) {
	if (!categories.length) return `${title}. No data.`;
	const parts = series.slice(0, 4).flatMap((s) => {
		const points = s.values.flatMap((v, i) => v === null ? [] : [{
			v,
			i
		}]);
		if (!points.length) return [`${s.label}: no values.`];
		const high = points.reduce((a, b) => b.v > a.v ? b : a);
		const low = points.reduce((a, b) => b.v < a.v ? b : a);
		return [`${s.label}: highest ${categories[high.i]} ${format(high.v)}, lowest ${categories[low.i]} ${format(low.v)}.`];
	});
	return `${title}. ${categories.length} ${categories.length === 1 ? "axis" : "axes"}. ${parts.join(" ")}`.trim();
}
/** What a reader hears and sees for the category at `index`: "Speed: Model A 7, Model B 5" over the visible series. */
function polarReadout(model, index) {
	const category = model.categories[index];
	if (category === void 0) return null;
	const rows = model.visible.map((s) => {
		const v = s.values[index];
		return {
			key: s.key,
			label: s.label,
			value: v === null ? MISSING_TEXT : model.formatValue(v),
			color: s.color
		};
	});
	return {
		title: category,
		rows,
		text: `${category}: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}`
	};
}
/** The gap between the outer ring and the category labels, px. */
const LABEL_GAP = 8;
/** The space kept between a label and the plot's edge, px. */
const EDGE = 4;
/** The circle never shrinks below this share of the half-size to make room for labels; long labels truncate instead. */
const MIN_RADIUS_SHARE = .5;
/**
* The radar layout at a size: the circle fits `min(width, height)`, shrunk so the measured category labels fit beside it
* (down to half the half-size, after which labels truncate with an ellipsis), then rings, spokes, labels, radius ticks
* and one closed shape per visible series. Empty data gives an empty layout with no NaN anywhere.
*/
function layoutPolar(model, options, adapters) {
	const { width, height } = options;
	const shape = options.shape ?? "polygon";
	const measure = adapters.measure;
	const startAngle = options.startAngle ?? 0;
	const angles = polarAngles(model.categories.length, startAngle, options.endAngle ?? startAngle + TAU);
	const cx = width / 2;
	const cy = height / 2;
	const half = Math.max(0, Math.min(width, height) / 2 - EDGE);
	const lineHeight = 13;
	const widest = model.categories.length ? measure.labelWidth(model.categories) : 0;
	const fitted = Math.min(width / 2 - LABEL_GAP - widest - EDGE, height / 2 - LABEL_GAP - lineHeight - EDGE);
	const radius = Math.max(0, Math.min(half, Math.max(half * MIN_RADIUS_SHARE, fitted)));
	const rs = radialScale(model.values, radius, {
		domain: model.domain,
		rings: options.rings
	});
	const rings = rs.ticks.map((value, i) => {
		const r = clamp(rs.scale(value), 0, radius);
		return {
			key: `ring-${i}`,
			value,
			r: round(r),
			d: gridRingPath(r, angles, shape)
		};
	});
	const spokes = angles.map((angle, index) => {
		const [x, y] = polar(radius, angle);
		return {
			key: `spoke-${index}`,
			index,
			x: round(x),
			y: round(y)
		};
	});
	const angleLabels = angles.map((angle, index) => {
		const full = model.categories[index] ?? "";
		const anchor = angleLabelAnchor(angle, radius + LABEL_GAP);
		const room = anchor.textAnchor === "start" ? width - (cx + anchor.x) - EDGE : anchor.textAnchor === "end" ? cx + anchor.x - EDGE : width - 8;
		const text = truncateLabel(full, Math.max(0, room), measure);
		return {
			key: `label-${index}`,
			index,
			text,
			full,
			truncated: text !== full,
			...anchor
		};
	});
	const firstAngle = angles[0] ?? startAngle;
	const radiusTicks = rings.map((ring, i) => {
		const [x, y] = polar(ring.r, firstAngle);
		return {
			key: `tick-${i}`,
			value: ring.value,
			label: model.formatValue(ring.value),
			x: round(x),
			y: round(y)
		};
	});
	const radar = model.visible.map((s) => {
		const points = radarPoints(s.values, angles, rs.scale);
		return {
			key: `radar-${s.key}`,
			series: s.key,
			color: s.color,
			d: radarPath(points),
			points
		};
	});
	return {
		width,
		height,
		cx,
		cy,
		radius,
		angles,
		shape,
		scale: rs.scale,
		domain: rs.domain,
		rings,
		spokes,
		angleLabels,
		radiusTicks,
		radar,
		bars: [],
		count: angles.length,
		hitRadius: radius + LABEL_GAP + widest
	};
}
/** The category under a point given in plot pixels (from the plot's top-left), or null: the nearest spoke on a radar, the ring under the point on a radial bar. */
function polarHitIndex(layout, x, y) {
	if (layout.bars.length) return radialBarHitIndex(layout, x, y);
	return nearestSpoke(x - layout.cx, y - layout.cy, layout.angles, layout.hitRadius);
}
/** Where the tooltip anchors for the category at `index`, in plot pixels: the outermost visible point on its spoke (a radar), the end of its bar (a radial bar). */
function polarAnchor(layout, index) {
	const bar = layout.bars[index];
	if (bar) {
		const [bx, by] = polar(bar.mid, bar.valueAngle);
		return {
			x: round(layout.cx + bx),
			y: round(layout.cy + by)
		};
	}
	const angle = layout.angles[index];
	if (angle === void 0) return null;
	const reach = layout.radar.reduce((max, mark) => {
		const p = mark.points[index];
		return p ? Math.max(max, Math.hypot(p.x, p.y)) : max;
	}, 0);
	const [x, y] = polar(reach || layout.radius * .5, angle);
	return {
		x: round(layout.cx + x),
		y: round(layout.cy + y)
	};
}
/**
* An annular sector with semicircular ends (a bar along a ring with round caps), centred on the origin. The caps stay
* inside `startAngle`..`endAngle`: the straight part is shortened by each cap, and a sweep too short for two caps draws
* one round dot at the start. Empty for a zero sweep or no thickness.
*/
function roundedArcPath(inner, outer, startAngle, endAngle) {
	const sweep = Math.min(TAU, endAngle - startAngle);
	const width = outer - inner;
	if (sweep <= 0 || width <= 0 || inner < 0) return "";
	const cap = width / 2;
	const mid = inner + cap;
	if (sweep >= TAU - 1e-6) return arcPath(inner, outer, 0, TAU);
	const capAngle = mid > 0 ? Math.min(Math.PI / 2, cap / mid) : 0;
	if (sweep <= capAngle * 2) {
		const [x, y] = polar(mid, startAngle + Math.min(capAngle, sweep / 2));
		return `M${fmt(x - cap)},${fmt(y)}a${fmt(cap)},${fmt(cap)},0,1,0,${fmt(cap * 2)},0a${fmt(cap)},${fmt(cap)},0,1,0,${fmt(-cap * 2)},0Z`;
	}
	const a0 = startAngle + capAngle;
	const a1 = endAngle - capAngle;
	const large = a1 - a0 > Math.PI ? 1 : 0;
	const [ox0, oy0] = polar(outer, a0);
	const [ox1, oy1] = polar(outer, a1);
	const [ix1, iy1] = polar(inner, a1);
	const [ix0, iy0] = polar(inner, a0);
	return `M${fmt(ox0)},${fmt(oy0)}A${fmt(outer)},${fmt(outer)},0,${large},1,${fmt(ox1)},${fmt(oy1)}A${fmt(cap)},${fmt(cap)},0,0,1,${fmt(ix1)},${fmt(iy1)}A${fmt(inner)},${fmt(inner)},0,${large},0,${fmt(ix0)},${fmt(iy0)}A${fmt(cap)},${fmt(cap)},0,0,1,${fmt(ox0)},${fmt(oy0)}Z`;
}
/** Bars in drawing order (input order, or largest first), the table (label, value, share of max), the summary and the legend. */
function buildRadialBarModel(options, adapters) {
	const { formats, palette } = adapters;
	const formatValue = options.formatValue ?? formats.number;
	const all = options.data.map((row, i) => {
		const raw = options.value(row);
		return {
			row,
			label: options.label(row),
			amount: Number.isFinite(raw) && raw > 0 ? raw : 0,
			color: options.color ? options.color(row, i) : palette.series(i)
		};
	});
	const ordered = options.sort ? all.toSorted((a, b) => b.amount - a.amount) : all;
	const largest = ordered.reduce((m, b) => Math.max(m, b.amount), 0);
	const max = options.max !== void 0 && Number.isFinite(options.max) && options.max > 0 ? options.max : largest;
	const shares = ordered.map((b) => max > 0 ? b.amount / max : 0);
	const share = (s) => max > 0 ? formats.percent(s) : "–";
	const categories = ordered.map((b) => b.label);
	const series = [{
		def: {
			key: "value",
			label: "Value",
			value: options.value
		},
		key: "value",
		label: "Value",
		color: ordered[0]?.color ?? palette.series(0),
		index: 0,
		hidden: false,
		values: ordered.map((b) => b.amount)
	}];
	const table = {
		columns: [
			"",
			"Value",
			`Share of ${formatValue(max)}`
		],
		rows: ordered.map((b, i) => [
			b.label,
			formatValue(b.amount),
			share(shares[i])
		])
	};
	const legendItems = ordered.map((b, i) => ({
		key: `${b.label}-${i}`,
		label: b.label,
		color: b.color,
		detail: formatValue(b.amount),
		mark: "square"
	}));
	const listed = ordered.slice(0, 4).map((b, i) => `${b.label} ${formatValue(b.amount)} (${share(shares[i])})`);
	const summary = ordered.length ? `${options.title}. ${ordered.length} ${ordered.length === 1 ? "bar" : "bars"} out of ${formatValue(max)}. ${listed.join(", ")}${ordered.length > 4 ? ", and more" : ""}.` : `${options.title}. No data.`;
	return {
		rows: ordered.map((b) => b.row),
		categories,
		series,
		visible: series,
		values: ordered.map((b) => b.amount),
		formatValue,
		table,
		summary,
		legendItems,
		max,
		colors: ordered.map((b) => b.color),
		amounts: ordered.map((b) => b.amount),
		shares,
		formatPercent: formats.percent
	};
}
/** What a reader hears and sees for the bar at `index`: "Storage: 72 of 100, 72%". */
function radialBarReadout(model, index) {
	const label = model.categories[index];
	if (label === void 0) return null;
	const amount = model.amounts[index] ?? 0;
	const value = model.formatValue(amount);
	const of = model.formatValue(model.max);
	const share = model.max > 0 ? model.formatPercent(model.shares[index] ?? 0) : "–";
	return {
		title: label,
		rows: [{
			key: "value",
			label,
			value,
			color: model.colors[index],
			strong: true
		}, {
			key: "share",
			label: `Share of ${of}`,
			value: share
		}],
		text: `${label}: ${value} of ${of}, ${share}`
	};
}
/**
* The radial bar layout: the circle fits `min(width, height)`, one ring per bar from the outside in (the first row
* outermost), each bar's track the full sweep and its value arc from the start to the value's angle, and each name at
* the bar's start on the side the sweep leaves open. Empty data gives an empty layout with no NaN anywhere.
*/
function layoutRadialBars(model, options, adapters) {
	const { width, height } = options;
	const startAngle = options.startAngle ?? 0;
	const endAngle = Math.max(startAngle, options.endAngle ?? startAngle + Math.PI * 1.5);
	const gap = Math.max(0, options.gap ?? 4);
	const cx = width / 2;
	const cy = height / 2;
	const radius = Math.max(0, Math.min(width, height) / 2 - EDGE);
	const n = model.categories.length;
	const auto = n ? (radius * .75 - gap * (n - 1)) / n : 0;
	const barSize = Math.max(0, options.barSize ?? clamp(auto, Math.min(6, radius / Math.max(1, n)), 28));
	const ccw = {
		x: -Math.cos(startAngle),
		y: -Math.sin(startAngle)
	};
	const anchor = ccw.x < -.1 ? "end" : ccw.x > .1 ? "start" : "middle";
	const bars = model.categories.map((full, index) => {
		const outer = Math.max(0, radius - index * (barSize + gap));
		const inner = Math.max(0, outer - barSize);
		const mid = (inner + outer) / 2;
		const share = clamp(model.shares[index] ?? 0, 0, 1);
		const valueAngle = startAngle + (endAngle - startAngle) * share;
		const [px, py] = polar(mid, startAngle);
		const lx = px + ccw.x * 8;
		const ly = py + ccw.y * 8;
		const room = anchor === "end" ? cx + lx - EDGE : anchor === "start" ? width - (cx + lx) - EDGE : width - 8;
		const text = truncateLabel(full, Math.max(0, room), adapters.measure);
		return {
			key: `bar-${index}`,
			index,
			color: model.colors[index] ?? "var(--dkc-muted)",
			inner: round(inner),
			outer: round(outer),
			mid: round(mid),
			startAngle,
			endAngle,
			valueAngle,
			d: share > 0 ? roundedArcPath(inner, outer, startAngle, valueAngle) : "",
			track: roundedArcPath(inner, outer, startAngle, endAngle),
			label: {
				x: round(lx),
				y: round(ly + 11 * .35),
				textAnchor: anchor,
				text,
				full,
				truncated: text !== full
			}
		};
	});
	return {
		width,
		height,
		cx,
		cy,
		radius,
		angles: bars.map(() => startAngle),
		shape: "circle",
		scale: linearScale([0, model.max || 1], [startAngle, endAngle]),
		domain: [0, model.max],
		rings: [],
		spokes: [],
		angleLabels: [],
		radiusTicks: [],
		radar: [],
		bars,
		count: n,
		hitRadius: radius
	};
}
/** The bar whose ring is under a point in plot pixels (anywhere along its track), or null. */
function radialBarHitIndex(layout, x, y) {
	const r = Math.hypot(x - layout.cx, y - layout.cy);
	const hit = layout.bars.findIndex((b) => r >= b.inner - 1 && r <= b.outer + 1);
	return hit < 0 ? null : hit;
}
/** Two decimals is sub-pixel at any zoom and keeps path strings short. */
function fmt(n) {
	return String(Math.round(n * 100) / 100 || 0);
}
function toPoint(r, angle) {
	const [x, y] = polar(r, angle);
	return {
		x,
		y
	};
}
/** Two decimals: sub-pixel, and keeps attributes short and stable (never -0). */
function round(n) {
	return Math.round(n * 100) / 100 || 0;
}
//#endregion
export { MISSING_TEXT, POLAR_GRID_SHAPES, angleDistance, angleLabelAnchor, buildPolarModel, buildRadialBarModel, gridRingPath, layoutPolar, layoutRadialBars, nearestSpoke, pointAngle, polarAnchor, polarAngles, polarHitIndex, polarReadout, radarPath, radarPoints, radialBarHitIndex, radialBarReadout, radialScale, roundedArcPath, truncateLabel };
