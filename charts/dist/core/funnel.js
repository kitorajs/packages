import "./measure.js";
import { truncateLabel } from "./polar.js";
//#region src/core/funnel.ts
/** The text a missing share reads as. */
const NONE = "–";
/** Stages in order with their shares of the first and the previous stage, the table, the summary. */
function buildFunnelModel(options, adapters) {
	const { formats, palette } = adapters;
	const formatValue = options.formatValue ?? formats.number;
	const n = options.data.length;
	const step = n > 1 ? Math.min(12, 48 / (n - 1)) : 0;
	const values = options.data.map((row) => {
		const v = options.value(row);
		return Number.isFinite(v) && v > 0 ? v : 0;
	});
	const first = values[0] ?? 0;
	const stages = options.data.map((row, i) => {
		const color = options.color ? options.color(row, i) : options.colorBy === "stage" ? palette.series(i) : i === 0 ? palette.series(0) : `color-mix(in oklab, ${palette.series(0)} ${Math.round(100 - step * i)}%, black)`;
		const previous = i > 0 ? values[i - 1] : 0;
		return {
			row,
			label: options.label(row),
			value: values[i],
			color,
			ofFirst: first > 0 ? values[i] / first : null,
			ofPrevious: i > 0 && previous > 0 ? values[i] / previous : null
		};
	});
	const pct = (s) => s === null ? NONE : formats.percent(s);
	const table = {
		columns: [
			"",
			"Value",
			"% of first",
			"% of previous"
		],
		rows: stages.map((s) => [
			s.label,
			formatValue(s.value),
			pct(s.ofFirst),
			pct(s.ofPrevious)
		])
	};
	const last = stages[stages.length - 1];
	const summary = !stages.length ? `${options.title}. No data.` : `${options.title}. ${stages.length} ${stages.length === 1 ? "stage" : "stages"} from ${stages[0].label} ${formatValue(stages[0].value)} to ${last.label} ${formatValue(last.value)}${last.ofFirst === null ? "" : `, ${pct(last.ofFirst)} of the first`}.`;
	return {
		stages,
		formatValue,
		formatPercent: formats.percent,
		table,
		summary
	};
}
/** "Signed up 1,240 · 31% of Visitors · 62% of the previous step", with tooltip rows for the same three facts. */
function funnelReadout(model, index) {
	const stage = model.stages[index];
	if (!stage) return null;
	const first = model.stages[0];
	const pct = (s) => s === null ? NONE : model.formatPercent(s);
	const value = model.formatValue(stage.value);
	const parts = [`${stage.label} ${value}`];
	if (index > 0) parts.push(`${pct(stage.ofFirst)} of ${first.label}`, `${pct(stage.ofPrevious)} of the previous step`);
	return {
		title: stage.label,
		rows: [{
			key: "value",
			label: stage.label,
			value,
			color: stage.color,
			strong: true
		}, ...index > 0 ? [{
			key: "first",
			label: `of ${first.label}`,
			value: pct(stage.ofFirst)
		}, {
			key: "previous",
			label: "of the previous step",
			value: pct(stage.ofPrevious)
		}] : []],
		text: parts.join(" · ")
	};
}
const PAD = 6;
/** The text of a stage's value label. */
function funnelLabelText(model, index, labels, percentOf) {
	const stage = model.stages[index];
	if (!stage || labels === "none") return "";
	const share = percentOf === "previous" ? index === 0 ? stage.ofFirst : stage.ofPrevious : stage.ofFirst;
	const pct = share === null ? NONE : model.formatPercent(share);
	const value = model.formatValue(stage.value);
	return labels === "value" ? value : labels === "percent" ? pct : `${value} · ${pct}`;
}
/**
* The funnel at a size. Stage widths (heights when horizontal) are shares of the largest stage, never reordered. A value
* label sits inside its stage when it fits, else beside it on the inline-end side when there is room, else centred on the
* stage over a pill, clamped to the plot, so no label ever leaves the plot.
*/
function layoutFunnel(model, options, adapters) {
	const { width, height } = options;
	const horizontal = options.orientation === "horizontal";
	const shape = options.shape ?? "funnel";
	const gap = Math.max(0, options.gap ?? 2);
	const labels = options.labels ?? "both";
	const percentOf = options.percentOf ?? "first";
	const rtl = options.direction === "rtl";
	const measure = adapters.measure;
	const n = model.stages.length;
	const largest = model.stages.reduce((m, s) => Math.max(m, s.value), 0);
	const size = (v) => largest > 0 ? v / largest : 0;
	const textWidth = (text) => measure.labelWidth([text]);
	const texts = model.stages.map((_, i) => funnelLabelText(model, i, labels, percentOf));
	const marks = [];
	if (!horizontal) {
		const nameW = n ? Math.min(Math.ceil(Math.max(...model.stages.map((s) => textWidth(s.label)))) + 12, Math.floor(width * .35)) : 0;
		const areaStart = rtl ? 0 : nameW;
		const areaW = Math.max(0, width - nameW);
		const centre = areaStart + areaW / 2;
		const maxW = Math.max(0, areaW - 12);
		const bandH = n ? Math.max(0, (height - gap * (n - 1)) / n) : 0;
		model.stages.forEach((stage, i) => {
			const y = i * (bandH + gap);
			const w = maxW * size(stage.value);
			const next = shape === "funnel" && i < n - 1 ? maxW * size(model.stages[i + 1].value) : w;
			const d = w <= 0 && next <= 0 ? "" : `M${f(centre - w / 2)},${f(y)}H${f(centre + w / 2)}L${f(centre + next / 2)},${f(y + bandH)}H${f(centre - next / 2)}Z`;
			const text = texts[i];
			const tw = textWidth(text) + 10;
			const narrow = Math.min(w, next);
			let valueLabel = null;
			if (text) {
				const midY = y + bandH / 2 + 11 * .35;
				const room = (areaW - w) / 2 - PAD;
				if (tw <= narrow - 4 && bandH >= 15) valueLabel = {
					x: f(centre),
					y: f(midY),
					textAnchor: "middle",
					text,
					inside: true,
					width: tw
				};
				else if (tw <= room) valueLabel = rtl ? {
					x: f(centre - w / 2 - PAD),
					y: f(midY),
					textAnchor: "end",
					text,
					inside: false,
					width: tw
				} : {
					x: f(centre + w / 2 + PAD),
					y: f(midY),
					textAnchor: "start",
					text,
					inside: false,
					width: tw
				};
				else {
					const fitted = truncateLabel(text, Math.max(0, width - 12 - 10), measure);
					valueLabel = {
						x: f(Math.min(Math.max(centre, PAD + tw / 2), width - PAD - tw / 2)),
						y: f(midY),
						textAnchor: "middle",
						text: fitted,
						inside: true,
						width: Math.min(tw, width - 12)
					};
				}
			}
			const nameText = truncateLabel(stage.label, Math.max(0, nameW - 12), measure);
			marks.push({
				key: `stage-${i}`,
				index: i,
				color: stage.color,
				d,
				band: {
					x: 0,
					y: f(y),
					width,
					height: f(bandH)
				},
				name: rtl ? {
					x: f(width - PAD),
					y: f(y + bandH / 2 + 11 * .35),
					textAnchor: "end",
					text: nameText,
					full: stage.label
				} : {
					x: PAD,
					y: f(y + bandH / 2 + 11 * .35),
					textAnchor: "start",
					text: nameText,
					full: stage.label
				},
				valueLabel
			});
		});
	} else {
		const areaH = Math.max(0, height - 19);
		const centre = areaH / 2;
		const maxH = Math.max(0, areaH - 12);
		const bandW = n ? Math.max(0, (width - gap * (n - 1)) / n) : 0;
		model.stages.forEach((stage, i) => {
			const x = rtl ? width - (i + 1) * bandW - i * gap : i * (bandW + gap);
			const h = maxH * size(stage.value);
			const next = shape === "funnel" && i < n - 1 ? maxH * size(model.stages[i + 1].value) : h;
			const [x0, x1, h0, h1] = rtl ? [
				x + bandW,
				x,
				h,
				next
			] : [
				x,
				x + bandW,
				h,
				next
			];
			const d = h <= 0 && next <= 0 ? "" : `M${f(x0)},${f(centre - h0 / 2)}L${f(x1)},${f(centre - h1 / 2)}V${f(centre + h1 / 2)}L${f(x0)},${f(centre + h0 / 2)}Z`;
			const text = texts[i];
			const mid = x + bandW / 2;
			const fitted = text ? truncateLabel(text, Math.max(0, bandW - 12), measure) : "";
			const tw = Math.min(textWidth(fitted) + 10, bandW);
			marks.push({
				key: `stage-${i}`,
				index: i,
				color: stage.color,
				d,
				band: {
					x: f(x),
					y: 0,
					width: f(bandW),
					height: f(areaH)
				},
				name: {
					x: f(mid),
					y: f(height - 6),
					textAnchor: "middle",
					text: truncateLabel(stage.label, Math.max(0, bandW - 4), measure),
					full: stage.label
				},
				valueLabel: fitted ? {
					x: f(mid),
					y: f(centre + 11 * .35),
					textAnchor: "middle",
					text: fitted,
					inside: true,
					width: tw
				} : null
			});
		});
	}
	return {
		width,
		height,
		marks,
		horizontal
	};
}
/** The stage under a point in plot pixels: the band along the funnel's axis, across the whole plot. */
function funnelHitIndex(layout, x, y) {
	const hit = layout.marks.findIndex((m) => layout.horizontal ? x >= m.band.x && x <= m.band.x + m.band.width : y >= m.band.y && y <= m.band.y + m.band.height);
	return hit < 0 || y < 0 || y > layout.height || x < 0 || x > layout.width ? null : hit;
}
function f(n) {
	return Math.round(n * 100) / 100 || 0;
}
//#endregion
export { buildFunnelModel, funnelHitIndex, funnelLabelText, funnelReadout, layoutFunnel };
