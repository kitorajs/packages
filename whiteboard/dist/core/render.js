import { round2 } from "./geometry.js";
import { isPathShape } from "./shapes.js";
import { smoothPath } from "./smoothing.js";
import { LINE_HEIGHT, estimateMeasurer, wrapText } from "./text.js";
//#region src/core/render.ts
/** Inner padding of text inside rects, ellipses and stickies. */
const TEXT_PADDING = 8;
const STICKY_RADIUS = 4;
/** `stroke-dasharray` for a dash style, scaled by stroke width. */
function dashArray(dash, strokeWidth) {
	if (dash === "dashed") return `${round2(strokeWidth * 4)} ${round2(strokeWidth * 3)}`;
	if (dash === "dotted") return `0 ${round2(strokeWidth * 2.5)}`;
}
function strokeAttrs(style) {
	const dash = dashArray(style.dash, style.strokeWidth);
	return {
		stroke: style.stroke,
		"stroke-width": style.strokeWidth,
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		...dash ? { "stroke-dasharray": dash } : {}
	};
}
/** The arrowhead triangle at `tip`, pointing away from `from`. */
function arrowHead(from, tip, strokeWidth) {
	const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
	const size = Math.max(10, strokeWidth * 4);
	const spread = Math.PI / 7;
	return [
		tip,
		{
			x: tip.x - size * Math.cos(angle - spread),
			y: tip.y - size * Math.sin(angle - spread)
		},
		{
			x: tip.x - size * Math.cos(angle + spread),
			y: tip.y - size * Math.sin(angle + spread)
		}
	];
}
function textNode(s, measurer) {
	if (!s.text) return null;
	const { fontSize, align, textColor } = s.style;
	const pad = s.kind === "text" ? 2 : 8;
	const width = Math.max(1, s.w - pad * 2);
	const lines = wrapText(s.text, s.kind === "ellipse" ? width * .75 : s.kind === "diamond" ? width * .55 : width + 1, fontSize, measurer);
	const lineH = fontSize * LINE_HEIGHT;
	const blockH = lines.length * lineH;
	const top = s.kind === "text" ? s.y + pad : s.kind === "sticky" ? s.y + pad : s.y + (s.h - blockH) / 2;
	const x = align === "start" ? s.x + pad : align === "end" ? s.x + s.w - pad : s.x + s.w / 2;
	return {
		tag: "text",
		attrs: {
			"font-size": fontSize,
			fill: textColor,
			"text-anchor": align,
			"font-family": "ui-sans-serif, system-ui, sans-serif"
		},
		lines: lines.map((text, i) => ({
			x: round2(x),
			y: round2(top + i * lineH + fontSize * .95),
			text
		}))
	};
}
function bodyNodes(s) {
	const st = s.style;
	if (isPathShape(s)) {
		const pts = s.points.map((p) => ({
			x: s.x + p.x,
			y: s.y + p.y
		}));
		const out = [{
			tag: "path",
			attrs: {
				d: s.kind === "draw" ? smoothPath(pts) : pts.map((p, i) => `${i === 0 ? "M" : "L"} ${round2(p.x)} ${round2(p.y)}`).join(" "),
				fill: "none",
				...strokeAttrs(st)
			}
		}];
		const tip = pts.at(-1);
		const from = pts.at(-2);
		if (s.kind === "arrow" && tip && from) out.push({
			tag: "polygon",
			attrs: {
				points: arrowHead(from, tip, st.strokeWidth).map((p) => `${round2(p.x)},${round2(p.y)}`).join(" "),
				fill: st.stroke,
				stroke: st.stroke,
				"stroke-width": st.strokeWidth,
				"stroke-linejoin": "round"
			}
		});
		return out;
	}
	if (s.kind === "ellipse") return [{
		tag: "ellipse",
		attrs: {
			cx: round2(s.x + s.w / 2),
			cy: round2(s.y + s.h / 2),
			rx: round2(s.w / 2),
			ry: round2(s.h / 2),
			fill: st.fill,
			...strokeAttrs(st)
		}
	}];
	if (s.kind === "diamond") {
		const cx = round2(s.x + s.w / 2);
		const cy = round2(s.y + s.h / 2);
		return [{
			tag: "polygon",
			attrs: {
				points: `${cx},${round2(s.y)} ${round2(s.x + s.w)},${cy} ${cx},${round2(s.y + s.h)} ${round2(s.x)},${cy}`,
				fill: st.fill,
				...strokeAttrs(st)
			}
		}];
	}
	if (s.kind === "rect") return [{
		tag: "rect",
		attrs: {
			x: round2(s.x),
			y: round2(s.y),
			width: round2(s.w),
			height: round2(s.h),
			rx: 4,
			fill: st.fill,
			...strokeAttrs(st)
		}
	}];
	if (s.kind === "sticky") return [{
		tag: "rect",
		attrs: {
			x: round2(s.x),
			y: round2(s.y),
			width: round2(s.w),
			height: round2(s.h),
			rx: STICKY_RADIUS,
			fill: st.fill === "none" ? "#fef08a" : st.fill,
			stroke: "rgba(0,0,0,0.08)",
			"stroke-width": 1
		}
	}];
	return [];
}
/** The SVG description of one shape: a group carrying rotation and opacity around its body and text. */
function describeShape(s, measurer = estimateMeasurer) {
	const children = bodyNodes(s);
	const text = textNode(s, measurer);
	if (text) children.push(text);
	const attrs = {};
	if (s.rotation !== 0) attrs.transform = `rotate(${round2(s.rotation * 180 / Math.PI)} ${round2(s.x + s.w / 2)} ${round2(s.y + s.h / 2)})`;
	if (s.style.opacity !== 1) attrs.opacity = s.style.opacity;
	return {
		tag: "g",
		attrs,
		children
	};
}
//#endregion
export { TEXT_PADDING, arrowHead, dashArray, describeShape };
