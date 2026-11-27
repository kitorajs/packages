import { bandScale, linearScale, niceDomain, timeTicks } from "./scale.js";
import { areaPath, barPath, linePath } from "./shape.js";
import { thinTicks } from "./measure.js";
import { normaliseColumns, stackColumns } from "./stack.js";
import { nearestIndex } from "./nearest.js";
//#region src/core/cartesian.ts
/** Every series type, for pickers and validation. */
const SERIES_TYPES = [
	"line",
	"area",
	"bar"
];
/** Every bar layout, for pickers and validation. */
const BAR_LAYOUTS = [
	"grouped",
	"stacked",
	"percent"
];
/** The default plot height. */
const CARTESIAN_HEIGHT = 240;
/** Spacing left between value-axis ticks, in pixels; sets the tick count from the plot size. */
const TICK_SPACING_Y = 56;
const TICK_SPACING_X = 110;
/** Corner radius of a bar's data end. */
const BAR_RADIUS = 4;
/** Above this many points, per-point dots and enter staggers are dropped. */
const DENSE_POINTS = 60;
/** The legend swatch for a series type. */
function seriesMark(type, dashed) {
	return type === "line" ? dashed ? "dashed" : "line" : "square";
}
/** A finite number, or null for a gap. */
function finite(value) {
	return value === null || value === void 0 || !Number.isFinite(value) ? null : value;
}
function numeric(v) {
	return v instanceof Date ? v.getTime() : typeof v === "number" ? v : NaN;
}
function defaultFormatX(value, unit, adapters) {
	if (value instanceof Date) return adapters.formats.date(value, unit);
	if (typeof value === "number") return adapters.formats.compact(value);
	return value;
}
/** Sorted rows, x kind, stacked spans, the table, the summary and the legend items for the visible series. */
function buildCartesianModel(options, hidden, adapters) {
	const { data, x, series, normalise = false, defaultType = "line" } = options;
	const { formats, palette } = adapters;
	const anyBar = series.some((s) => (s.type ?? defaultType) === "bar");
	const first = data.length ? x(data[0]) : "";
	const kind = anyBar || typeof first === "string" ? "band" : first instanceof Date ? "time" : "number";
	const rows = kind === "band" ? [...data] : data.toSorted((a, b) => numeric(x(a)) - numeric(x(b)));
	const xs = rows.map(x);
	const visible = series.map((def, index) => ({
		def,
		index
	})).filter(({ def }) => !hidden.has(def.key));
	const rawColumns = visible.map(({ def }) => rows.map((row) => finite(def.value(row))));
	const groups = /* @__PURE__ */ new Map();
	visible.forEach(({ def }, i) => {
		if (def.stack !== void 0) groups.set(def.stack, [...groups.get(def.stack) ?? [], i]);
	});
	const spans = rawColumns.map((column) => column.map((v) => v === null ? null : [0, v]));
	for (const members of groups.values()) {
		const columns = members.map((i) => rawColumns[i]);
		const stacked = stackColumns(normalise ? normaliseColumns(columns) : columns);
		members.forEach((seriesIndex, m) => {
			spans[seriesIndex] = stacked[m].map((span) => span ? [span[0], span[1]] : null);
		});
	}
	const resolved = visible.map(({ def, index }, i) => ({
		def,
		type: def.type ?? defaultType,
		color: def.color ?? palette.series(index),
		spans: spans[i],
		raw: rawColumns[i],
		stacked: def.stack !== void 0
	}));
	let unit = "day";
	if (kind === "time" && xs.length > 1) unit = timeTicks(numeric(xs[0]), numeric(xs[xs.length - 1]), void 0, { utc: formats.timeZone === "UTC" }).unit;
	const formatX = options.formatX ?? ((v) => defaultFormatX(v, unit, adapters));
	const formatTitle = options.formatX ?? ((v) => v instanceof Date ? unit === "hour" || unit === "minute" ? `${formats.dateLong(v)} ${formats.date(v, unit)}` : formats.dateLong(v) : defaultFormatX(v, unit, adapters));
	const formatValue = options.formatValue ?? formats.number;
	const table = {
		columns: [options.xLabel ?? "", ...series.map((s) => s.label)],
		rows: rows.map((row, r) => [formatTitle(xs[r]), ...series.map((s) => {
			const v = finite(s.value(row));
			return v === null ? "–" : formatValue(v);
		})])
	};
	const legendItems = series.map((s, i) => ({
		key: s.key,
		label: s.label,
		color: s.color ?? palette.series(i),
		hidden: hidden.has(s.key),
		mark: seriesMark(s.type ?? defaultType, s.dashed)
	}));
	const summary = summarise(options.title, resolved, xs.map(formatTitle), formatValue);
	return {
		kind,
		rows,
		xs,
		numericXs: xs.map(numeric),
		resolved,
		unit,
		formatX,
		formatTitle,
		formatValue,
		table,
		summary,
		legendItems,
		normalise
	};
}
/** "Revenue: from 1,200 (Jan) to 4,500 (Dec), low 900 (Mar), high 5,100 (Oct)." for up to four series. */
function summarise(title, series, labels, format) {
	const parts = series.slice(0, 4).flatMap((s) => {
		const points = s.raw.flatMap((v, i) => v === null ? [] : [{
			v,
			i
		}]);
		if (!points.length) return [];
		const first = points[0];
		const last = points[points.length - 1];
		const low = points.reduce((a, b) => b.v < a.v ? b : a);
		const high = points.reduce((a, b) => b.v > a.v ? b : a);
		return [`${s.def.label}: from ${format(first.v)} (${labels[first.i]}) to ${format(last.v)} (${labels[last.i]}), low ${format(low.v)} (${labels[low.i]}), high ${format(high.v)} (${labels[high.i]}).`];
	});
	return `${title}. ${labels.length} points. ${parts.join(" ")}`;
}
/** Lays the model out at `width`. Pure: the same inputs always give the same geometry, on the server too. */
function layoutCartesian(model, options, width, adapters) {
	const { kind, rows, xs, numericXs, resolved, formatX } = model;
	const { formats, measure } = adapters;
	const height = options.height ?? 240;
	const horizontal = options.orientation === "horizontal" && kind === "band";
	const tickCount = Math.max(2, Math.round((horizontal ? width : height) / (horizontal ? TICK_SPACING_X : TICK_SPACING_Y)));
	const filled = resolved.some((s) => s.type !== "line");
	const values = [];
	for (const s of resolved) for (const span of s.spans) {
		if (!span) continue;
		if (s.type === "line" && !s.stacked) values.push(span[1]);
		else values.push(span[0], span[1]);
	}
	for (const ref of options.references ?? []) values.push(ref.value);
	if (options.zero ?? filled) values.push(0);
	const [lo, hi] = model.normalise ? [0, 1] : options.valueDomain ? niceDomain(options.valueDomain[0], options.valueDomain[1], tickCount) : niceDomain(values.length ? Math.min(...values) : 0, values.length ? Math.max(...values) : 1, tickCount);
	const valueTickValues = linearScale([lo, hi], [0, 1]).ticks(tickCount);
	const formatTick = options.formatTick ?? (model.normalise ? formats.percent : formats.axis(valueTickValues));
	const valueLabels = valueTickValues.map(formatTick);
	const categoryLabels = kind === "band" ? xs.map(formatX) : [];
	const endLabelSeries = options.endLabels ? resolved.filter((s) => s.type !== "bar") : [];
	const margin = {
		top: options.valueLabel && !horizontal ? 22 : 8,
		right: endLabelSeries.length ? Math.min(140, measure.labelWidth(endLabelSeries.map((s) => s.def.label)) + 14) : horizontal ? 16 : 10,
		bottom: 22 + (options.xLabel && !horizontal ? 14 : 0),
		left: horizontal ? Math.min(160, measure.labelWidth(categoryLabels) + 12) : Math.max(24, measure.labelWidth(valueLabels) + 10)
	};
	const plotW = Math.max(10, width - margin.left - margin.right);
	const plotH = Math.max(10, height - margin.top - margin.bottom);
	const categoryLength = horizontal ? plotH : plotW;
	const valueScale = linearScale([lo, hi], horizontal ? [0, plotW] : [plotH, 0]);
	const keys = rows.map((_, i) => String(i));
	const anyBar = resolved.some((s) => s.type === "bar");
	const band = bandScale(keys, [0, categoryLength], anyBar ? .28 : 0, anyBar ? .14 : 0);
	const xMin = numericXs.length ? numericXs[0] : 0;
	const xMax = numericXs.length ? numericXs[numericXs.length - 1] : 1;
	const continuous = linearScale([xMin, xMax], [0, categoryLength]);
	const positions = rows.map((_, i) => kind === "band" ? band(String(i)) + band.bandwidth / 2 : continuous(numericXs[i]));
	const at = (i, value) => horizontal ? {
		x: valueScale(value),
		y: positions[i]
	} : {
		x: positions[i],
		y: valueScale(value)
	};
	const valueTicks = valueTickValues.map((v, i) => ({
		position: valueScale(v),
		label: valueLabels[i],
		key: `v${v}`
	}));
	let categoryTicks;
	if (kind === "band") categoryTicks = thinTicks(rows.map((_, i) => ({
		position: positions[i],
		label: categoryLabels[i],
		key: `c${i}`
	})), horizontal ? 2 : 12, horizontal ? "y" : "x", measure);
	else if (kind === "time") {
		const time = timeTicks(xMin, xMax, Math.max(2, Math.round(plotW / TICK_SPACING_X)), { utc: formats.timeZone === "UTC" });
		const format = options.formatX ?? ((v) => defaultFormatX(v, time.unit, adapters));
		categoryTicks = thinTicks(time.ticks.map((t) => ({
			position: continuous(t),
			label: format(new Date(t)),
			key: `t${t}`
		})), 12, "x", measure);
	} else {
		const ticks = continuous.ticks(Math.max(2, Math.round(plotW / TICK_SPACING_X)));
		const format = options.formatX ?? formats.axis(ticks);
		categoryTicks = ticks.map((t) => ({
			position: continuous(t),
			label: format(t),
			key: `n${t}`
		}));
	}
	const barSeries = resolved.filter((s) => s.type === "bar");
	const groupOf = (s) => s.def.stack ?? `solo:${s.def.key}`;
	const barGroups = [...new Set(barSeries.map(groupOf))];
	const inner = bandScale(barGroups, [0, band.bandwidth], barGroups.length > 1 ? .12 : 0, 0);
	const baseline = valueScale(Math.min(Math.max(0, lo), hi));
	const outermost = /* @__PURE__ */ new Map();
	for (const group of barGroups) {
		const members = barSeries.filter((s) => groupOf(s) === group);
		rows.forEach((_, i) => {
			let pos = null;
			let neg = null;
			for (const s of members) {
				const span = s.spans[i];
				if (!span || span[1] - span[0] === 0) continue;
				if (span[0] >= 0) pos = s.def.key;
				else neg = s.def.key;
			}
			outermost.set(`${group}|${i}`, {
				pos,
				neg
			});
		});
	}
	const bars = barSeries.flatMap((s) => {
		const group = groupOf(s);
		const offset = inner(group);
		return s.spans.flatMap((span, i) => {
			if (!span) return [];
			const [v0, v1] = span;
			const negative = v1 <= 0 && v0 < 0;
			const ends = outermost.get(`${group}|${i}`);
			const isOuter = negative ? ends?.neg === s.def.key : ends?.pos === s.def.key;
			const gapLow = s.stacked && (negative ? v1 !== 0 : v0 !== 0) ? 1 : 0;
			const gapHigh = s.stacked && !isOuter ? 1 : 0;
			const c0 = band(String(i)) + offset;
			const a = valueScale(negative ? v1 : v0);
			const b = valueScale(negative ? v0 : v1);
			let d;
			let end;
			let grow;
			if (horizontal) {
				end = isOuter ? negative ? "left" : "right" : "none";
				const x0 = negative ? b + gapHigh : a + gapLow;
				const x1 = negative ? a - gapLow : b - gapHigh;
				d = barPath(Math.min(x0, x1), c0, Math.abs(x1 - x0), inner.bandwidth, BAR_RADIUS, end);
				grow = negative ? "dkc-grow-left" : "dkc-grow-right";
			} else {
				end = isOuter ? negative ? "bottom" : "top" : "none";
				const y0 = negative ? a + gapLow : b + gapHigh;
				const y1 = negative ? b - gapHigh : a - gapLow;
				d = barPath(c0, Math.min(y0, y1), inner.bandwidth, Math.abs(y1 - y0), BAR_RADIUS, end);
				grow = negative ? "dkc-grow-down" : "dkc-grow-up";
			}
			return d ? [{
				key: `${s.def.key}-${i}`,
				series: s.def.key,
				index: i,
				d,
				color: s.color,
				grow
			}] : [];
		});
	});
	const curveOf = (s) => s.def.curve ?? options.curve ?? "monotone";
	const areaSeries = resolved.filter((s) => s.type === "area");
	const lineLike = resolved.filter((s) => s.type !== "bar");
	const stackedAreas = areaSeries.some((s) => s.stacked);
	const floor = Math.min(Math.max(0, lo), hi);
	const areas = areaSeries.map((s) => {
		const top = s.spans.map((span, i) => span ? at(i, span[1]) : null);
		const bottom = s.spans.map((span, i) => span ? at(i, s.stacked ? span[0] : floor) : null);
		return {
			key: `area-${s.def.key}`,
			series: s.def.key,
			d: areaPath(top, bottom, curveOf(s)),
			color: s.color,
			gradient: !stackedAreas
		};
	});
	const lines = lineLike.map((s) => {
		const points = s.spans.map((span, i) => span ? at(i, span[1]) : null);
		const edge = s.type === "area" && stackedAreas;
		return {
			key: `line-${s.def.key}`,
			series: s.def.key,
			d: linePath(points, curveOf(s)),
			stroke: edge ? "var(--dkc-surface)" : s.color,
			width: edge ? 1.5 : 2,
			dashed: s.def.dashed ?? false
		};
	});
	const dense = rows.length > 60;
	const dots = dense ? [] : lineLike.filter((s) => s.def.dots).flatMap((s) => s.spans.flatMap((span, i) => {
		if (!span) return [];
		const p = at(i, span[1]);
		return [{
			key: `dot-${s.def.key}-${i}`,
			series: s.def.key,
			index: i,
			x: p.x,
			y: p.y,
			color: s.color
		}];
	}));
	const endLabels = [];
	if (endLabelSeries.length && !horizontal) {
		const placed = endLabelSeries.flatMap((s) => {
			let last = -1;
			s.spans.forEach((span, i) => {
				if (span) last = i;
			});
			const span = last < 0 ? null : s.spans[last];
			if (!span) return [];
			const p = at(last, span[1]);
			return [{
				key: s.def.key,
				label: s.def.label,
				color: s.color,
				x: p.x,
				y: p.y
			}];
		}).toSorted((a, b) => a.y - b.y);
		for (let i = 1; i < placed.length; i++) placed[i].y = Math.max(placed[i].y, placed[i - 1].y + 13);
		endLabels.push(...placed);
	}
	const references = (options.references ?? []).map((ref) => ({
		key: `ref-${ref.value}`,
		position: valueScale(ref.value),
		label: ref.label
	}));
	return {
		width,
		height,
		horizontal,
		margin,
		plotW,
		plotH,
		domain: [lo, hi],
		valueScale,
		band,
		positions,
		categoryLength,
		valueTicks,
		categoryTicks,
		anyBar,
		baseline,
		dense,
		bars,
		areas,
		lines,
		dots,
		endLabels,
		references,
		stacked: resolved.some((s) => s.stacked)
	};
}
/** The active point of each line or area at row `index`. */
function activePoints(model, layout, index) {
	return model.resolved.filter((s) => s.type !== "bar").flatMap((s) => {
		const span = s.spans[index];
		if (!span) return [];
		const v = layout.valueScale(span[1]);
		const c = layout.positions[index];
		return [{
			key: `active-${s.def.key}`,
			series: s.def.key,
			index,
			x: layout.horizontal ? v : c,
			y: layout.horizontal ? c : v,
			color: s.color
		}];
	});
}
/** The row under a pointer at plot-local `(px, py)`, or null when it is outside the plot (4px slack). */
function pointerRow(model, layout, px, py) {
	if (!model.rows.length) return null;
	const { horizontal, categoryLength, plotW, plotH } = layout;
	const local = horizontal ? py : px;
	const across = horizontal ? px : py;
	if (local < -4 || local > categoryLength + 4 || across < -4 || across > (horizontal ? plotW : plotH) + 4) return null;
	return model.kind === "band" ? layout.band.indexAt(local) : nearestIndex(layout.positions, local);
}
/** The tooltip title, rows (stacks top-first, plus a Total) and the announced sentence for row `index`. */
function cartesianReadout(model, index, formats) {
	if (!model.rows[index]) return null;
	const { resolved, formatValue, normalise } = model;
	const rows = [];
	const ordered = resolved.some((s) => s.stacked) ? resolved.toReversed() : resolved;
	for (const s of ordered) {
		const raw = s.raw[index];
		const span = s.spans[index];
		const share = normalise && span ? span[1] - span[0] : null;
		rows.push({
			key: s.def.key,
			label: s.def.label,
			value: raw === null ? "–" : share !== null ? `${formats.percent(share)} · ${formatValue(raw)}` : formatValue(raw),
			color: s.color,
			mark: seriesMark(s.type, s.def.dashed)
		});
	}
	const stackedValues = resolved.filter((s) => s.stacked).map((s) => s.raw[index]);
	if (stackedValues.length > 1 && !normalise) rows.push({
		key: "__total",
		label: "Total",
		value: formatValue(stackedValues.reduce((sum, v) => sum + (v ?? 0), 0)),
		strong: true
	});
	const title = model.formatTitle(model.xs[index]);
	return {
		title,
		rows,
		text: `${title}: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}`
	};
}
/** Where the tooltip anchors (frame pixels) for row `index`; `pointer` is the pointer's offset across the categories, if any. */
function tooltipAnchor(model, layout, index, pointer) {
	const { margin, horizontal, positions, plotH, valueScale } = layout;
	const c = positions[index] ?? 0;
	if (horizontal) {
		const extent = Math.max(...model.resolved.map((s) => {
			const span = s.spans[index];
			return span ? valueScale(span[1]) : 0;
		}), 0);
		return {
			x: margin.left + (pointer ?? extent),
			y: margin.top + c
		};
	}
	return {
		x: margin.left + c,
		y: margin.top + (pointer ?? plotH / 3)
	};
}
//#endregion
export { BAR_LAYOUTS, CARTESIAN_HEIGHT, DENSE_POINTS, SERIES_TYPES, activePoints, buildCartesianModel, cartesianReadout, finite, layoutCartesian, pointerRow, seriesMark, tooltipAnchor };
