import { ESTIMATE_MEASURE } from "../core/measure.js";
//#region src/dom/export.ts
const SVG_NS = "http://www.w3.org/2000/svg";
/** Every export format, for pickers and validation. */
const CHART_EXPORT_FORMATS = ["svg", "png"];
/** Paint attributes whose value may name a CSS variable, `currentColor` or a `color-mix()`. */
const PAINT_ATTRIBUTES = [
	"fill",
	"stroke",
	"stop-color",
	"color"
];
/** Matches a paint value the file cannot carry as written. */
const UNRESOLVED = /var\(|currentcolor|color-mix\(/i;
/** Elements an export leaves out: interaction marks, never data. */
const SKIP = "[data-export-skip]";
const TITLE_FONT = 13;
const LEGEND_FONT = 12;
const PAD = 8;
/** The chart's title: the text of the element that names the figure. */
function figureTitle(figure) {
	const id = figure.getAttribute("aria-labelledby");
	return ((id ? figure.ownerDocument.getElementById(id) : null)?.textContent ?? "").trim() || "Chart";
}
/** The chart's summary sentence, as the hidden screen reader block carries it. */
function figureSummary(figure) {
	return (figure.querySelector("[data-part=\"chart-summary\"]")?.textContent ?? "").trim();
}
/** The plot's <svg>: the first one inside the frame's plot box. */
function chartPlotSvg(figure) {
	return figure.querySelector("[data-part=\"chart-plot\"] svg");
}
/** A file-safe name from a chart title: "Revenue (EUR), 2026" → "revenue-eur-2026". */
function chartFileName(title, format) {
	return `${title.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "chart"}.${format}`;
}
/** `var(--x, fallback)` resolved against an element's custom properties, innermost first; what is left unresolved stays. */
function substituteVars(value, el) {
	const style = getComputedStyle(el);
	let out = value;
	for (let i = 0; i < 8 && /var\(/.test(out); i++) out = out.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, (_m, name, fallback) => style.getPropertyValue(name).trim() || (fallback ?? "").trim());
	return out;
}
/** A colour the file can carry: the browser's computed colour for `prop`, else the value with its variables substituted. */
function resolvePaint(original, prop, value) {
	const computed = getComputedStyle(original).getPropertyValue(prop).trim();
	if (computed && !UNRESOLVED.test(computed)) return computed;
	let out = substituteVars(value, original);
	if (/currentcolor/i.test(out)) out = out.replace(/currentcolor/gi, getComputedStyle(original).color || "#000");
	return /var\(/.test(out) || out === "" ? "#808080" : out;
}
/** Copies the original's resolved paint, font and opacity onto its clone, recursively, dropping skipped elements. */
function bake(original, clone) {
	for (const attr of PAINT_ATTRIBUTES) {
		const value = clone.getAttribute(attr);
		if (value && UNRESOLVED.test(value)) clone.setAttribute(attr, resolvePaint(original, attr, value));
	}
	const style = clone.getAttribute("style");
	if (style && UNRESOLVED.test(style)) clone.setAttribute("style", substituteVars(style, original).replace(/currentcolor/gi, getComputedStyle(original).color || "#000"));
	if (clone.tagName.toLowerCase() === "text") {
		const size = getComputedStyle(original).fontSize;
		if (!clone.getAttribute("font-size") && size) clone.setAttribute("font-size", size);
	}
	clone.removeAttribute("class");
	const kids = Array.from(original.children);
	const cloneKids = Array.from(clone.children);
	kids.forEach((kid, i) => {
		const c = cloneKids[i];
		if (!c) return;
		if (kid.matches(SKIP)) c.remove();
		else bake(kid, c);
	});
}
/** The legend's entries as the frame's `Legend` marks them: `data-color` (the series colour as written) and `data-label` on each item. */
function legendEntries(figure) {
	return Array.from(figure.querySelectorAll("ul[aria-label=\"Legend\"] > li[data-color]")).map((li) => ({
		color: resolvePaint(li, "--dkc-export-color", li.getAttribute("data-color") ?? "currentColor"),
		label: li.getAttribute("data-label") ?? (li.textContent ?? "").trim(),
		hidden: li.hasAttribute("data-hidden")
	}));
}
/** A text width at `size` px with the measure (which measures at the tick font), scaled. */
function widthAt(measure, text, size) {
	return measure.labelWidth([text]) * size / 11;
}
function el(doc, tag, attrs) {
	const node = doc.createElementNS(SVG_NS, tag);
	for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
	return node;
}
/** The chart as a standalone SVG document (its text): the plot with its paints resolved, the title and the legend above it. */
function exportChartSvg(figure, options = {}) {
	const doc = figure.ownerDocument;
	const plot = chartPlotSvg(figure);
	if (!plot) throw new Error("No chart plot to export: the figure has no plot <svg> (is the table view showing?).");
	const measure = options.measure ?? ESTIMATE_MEASURE;
	const title = figureTitle(figure);
	const summary = figureSummary(figure);
	const width = Math.max(1, Math.round(Number(plot.getAttribute("width")) || plot.getBoundingClientRect().width || 300));
	const plotHeight = Math.max(1, Math.round(Number(plot.getAttribute("height")) || plot.getBoundingClientRect().height || 150));
	const font = getComputedStyle(figure).fontFamily || "system-ui, sans-serif";
	const ink = resolvePaint(figure, "color", "var(--dkc-ink, currentColor)");
	const muted = substituteVars("var(--dkc-muted, #808080)", figure);
	const surface = substituteVars("var(--dkc-surface, #ffffff)", figure);
	const background = options.background ?? surface;
	const out = el(doc, "svg", {
		version: "1.1",
		width,
		"font-family": font
	});
	const titleEl = el(doc, "title", {});
	titleEl.textContent = title;
	out.append(titleEl);
	if (summary) {
		const desc = el(doc, "desc", {});
		desc.textContent = summary;
		out.append(desc);
	}
	const bg = background === "transparent" ? null : el(doc, "rect", {
		x: 0,
		y: 0,
		width,
		height: 0,
		fill: background
	});
	if (bg) out.append(bg);
	let y = PAD;
	if (options.title ?? true) {
		const t = el(doc, "text", {
			x: PAD,
			y: y + TITLE_FONT,
			"font-size": TITLE_FONT,
			"font-weight": 600,
			fill: ink
		});
		t.textContent = title;
		out.append(t);
		y += 21;
	}
	if (options.legend ?? true) {
		const entries = legendEntries(figure);
		if (entries.length) {
			const legend = el(doc, "g", {
				"data-part": "legend",
				"font-size": LEGEND_FONT
			});
			let x = PAD;
			let rowY = y;
			for (const entry of entries) {
				const w = 16 + widthAt(measure, entry.label, LEGEND_FONT);
				if (x > PAD && x + w > width - PAD) {
					x = PAD;
					rowY += 20;
				}
				legend.append(el(doc, "rect", {
					"data-part": "swatch",
					x,
					y: rowY + 2,
					width: 10,
					height: 10,
					rx: 2,
					fill: entry.color,
					"fill-opacity": entry.hidden ? .4 : 1
				}));
				const label = el(doc, "text", {
					x: x + 16,
					y: rowY + LEGEND_FONT - 1,
					fill: entry.hidden ? muted : ink,
					"text-decoration": entry.hidden ? "line-through" : "none"
				});
				label.textContent = entry.label;
				legend.append(label);
				x += w + 14;
			}
			out.append(legend);
			y = rowY + LEGEND_FONT + PAD + 4;
		}
	}
	const clone = plot.cloneNode(true);
	bake(plot, clone);
	for (const skipped of Array.from(clone.querySelectorAll(SKIP))) skipped.remove();
	clone.removeAttribute("aria-hidden");
	clone.setAttribute("x", "0");
	clone.setAttribute("y", String(y));
	clone.setAttribute("width", String(width));
	clone.setAttribute("height", String(plotHeight));
	clone.setAttribute("overflow", "visible");
	clone.setAttribute("fill", ink);
	out.append(clone);
	const height = Math.ceil(y + plotHeight + PAD);
	out.setAttribute("height", String(height));
	out.setAttribute("viewBox", `0 0 ${width} ${height}`);
	if (bg) bg.setAttribute("height", String(height));
	return new XMLSerializer().serializeToString(out);
}
/** The size of an SVG document's root, in CSS pixels. */
function svgSize(svg) {
	const w = /<svg[^>]*\swidth="([\d.]+)"/.exec(svg)?.[1];
	const h = /<svg[^>]*\sheight="([\d.]+)"/.exec(svg)?.[1];
	return {
		width: Number(w) || 300,
		height: Number(h) || 150
	};
}
/**
* The chart as a PNG: the exported SVG drawn into a canvas at `scale` (default `max(2, devicePixelRatio)`). Rejects with
* a clear message when the browser refuses (a tainted canvas, a content security policy that blocks `blob:` images).
*/
async function exportChartPng(figure, options = {}) {
	const svg = exportChartSvg(figure, options);
	const view = figure.ownerDocument.defaultView;
	const scale = options.scale ?? Math.max(2, view?.devicePixelRatio ?? 1);
	const { width, height } = svgSize(svg);
	const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
	const fail = (why) => /* @__PURE__ */ new Error(`Could not draw the chart as a PNG: ${why.replace(/\.+$/, "")}. The SVG download still works.`);
	try {
		const image = new Image();
		await new Promise((resolve, reject) => {
			image.addEventListener("load", () => resolve(), { once: true });
			image.addEventListener("error", () => reject(fail("the browser would not load the chart as an image (a content security policy may block blob: images)")), { once: true });
			image.src = url;
		});
		const canvas = figure.ownerDocument.createElement("canvas");
		canvas.width = Math.max(1, Math.round(width * scale));
		canvas.height = Math.max(1, Math.round(height * scale));
		const ctx = canvas.getContext("2d");
		if (!ctx) throw fail("this browser has no 2D canvas");
		ctx.scale(scale, scale);
		ctx.drawImage(image, 0, 0, width, height);
		return await new Promise((resolve, reject) => {
			try {
				canvas.toBlob((blob) => blob ? resolve(blob) : reject(fail("the canvas produced no image")), "image/png");
			} catch (error) {
				const message = typeof error === "object" && error !== null && "message" in error ? String(error.message) : "";
				reject(fail(message || "the canvas was refused"));
			}
		});
	} finally {
		URL.revokeObjectURL(url);
	}
}
/** Saves a blob as a file through a temporary link (the browser's download). */
function downloadBlob(blob, fileName, doc = document) {
	const url = URL.createObjectURL(blob);
	const a = doc.createElement("a");
	a.href = url;
	a.download = fileName;
	a.rel = "noopener";
	a.style.display = "none";
	doc.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
//#endregion
export { CHART_EXPORT_FORMATS, chartFileName, chartPlotSvg, downloadBlob, exportChartPng, exportChartSvg };
