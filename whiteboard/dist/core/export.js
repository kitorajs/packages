import { round2, unionBoxes } from "./geometry.js";
import { shapeBounds } from "./shapes.js";
import { shapesInOrder } from "./doc.js";
import { estimateMeasurer } from "./text.js";
import { describeShape } from "./render.js";
//#region src/core/export.ts
const DEFAULT_PADDING = 16;
const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const attrString = (attrs) => Object.entries(attrs).map(([k, v]) => ` ${k}="${escapeXml(String(v))}"`).join("");
/** One SVG node as markup. */
function nodeToSvg(node) {
	if (node.tag === "g") return `<g${attrString(node.attrs)}>${node.children.map(nodeToSvg).join("")}</g>`;
	if (node.tag === "text") return `<text${attrString(node.attrs)}>${node.lines.map((l) => `<tspan x="${l.x}" y="${l.y}">${escapeXml(l.text)}</tspan>`).join("")}</text>`;
	return `<${node.tag}${attrString(node.attrs)}/>`;
}
/** The world box an export covers (content bounds plus padding), or null for an empty board. */
function exportBounds(shapes, padding = DEFAULT_PADDING) {
	const b = unionBoxes(shapes.map(shapeBounds));
	return b ? {
		x: b.x - padding,
		y: b.y - padding,
		w: b.w + padding * 2,
		h: b.h + padding * 2
	} : null;
}
/** The board as a standalone SVG document. An empty board gives a 1×1 empty SVG. */
function exportSvg(doc, options = {}) {
	const shapes = shapesInOrder(doc).filter((s) => !options.ids || options.ids.has(s.id));
	const box = exportBounds(shapes, options.padding ?? DEFAULT_PADDING) ?? {
		x: 0,
		y: 0,
		w: 1,
		h: 1
	};
	const measurer = options.measurer ?? estimateMeasurer;
	const vb = [
		box.x,
		box.y,
		box.w,
		box.h
	].map(round2).join(" ");
	const bg = options.background ? `<rect x="${round2(box.x)}" y="${round2(box.y)}" width="${round2(box.w)}" height="${round2(box.h)}" fill="${escapeXml(options.background)}"/>` : "";
	const body = shapes.map((s) => nodeToSvg(options.describe?.(s) ?? describeShape(s, measurer))).join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.ceil(box.w)}" height="${Math.ceil(box.h)}">${bg}${body}</svg>`;
}
//#endregion
export { exportBounds, exportSvg, nodeToSvg };
