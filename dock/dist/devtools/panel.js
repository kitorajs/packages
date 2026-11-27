"use client";
import { SIDES } from "../core/vocabulary.js";
import { DEFAULT_ZONE_GEOMETRY, edgeBand } from "../core/hit-test.js";
import { checkInvariants } from "../core/invariants.js";
import { allGroups, layoutOutline } from "../core/outline.js";
import { useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/panel.tsx
/** How many actions the log keeps. */
const DEVTOOLS_LOG_LIMIT = 50;
/** The zone overlay paints above the dock, its floats and its drop overlay (a dev tool, so the top of the page). */
const ZONES_Z_INDEX = 2147483e3;
const VIEWS = [
	"tree",
	"actions",
	"zones"
];
/** The layout as indented lines. */
function treeLines(layout) {
	const out = [];
	const walk = (id, depth) => {
		const node = layout.nodes[id];
		const pad = "  ".repeat(depth);
		if (!node) return void out.push(`${pad}? ${id}`);
		if (node.kind === "group") return void out.push(`${pad}${id} [${node.panels.map((p) => p === node.active ? `${p}*` : p).join(", ")}]${node.locked ? " locked" : ""}`);
		out.push(`${pad}${id} ${node.orientation} ${node.sizes.map((s) => s.toFixed(2)).join(" / ")}`);
		node.children.forEach((c) => walk(c, depth + 1));
	};
	if (layout.root) walk(layout.root, 0);
	else out.push("(empty main area)");
	for (const side of SIDES) {
		const b = layout.borders?.[side];
		if (b) out.push(`border ${side} [${b.panels.map((p) => p === b.open ? `${p}*` : p).join(", ")}] ${b.sizePx}px`);
	}
	for (const [id, f] of Object.entries(layout.floats ?? {})) {
		out.push(`${id}${f.popout ? ` popout (${f.popout})` : " float"} ${f.bounds.width}×${f.bounds.height} at ${f.bounds.left},${f.bounds.top}`);
		walk(f.root, 1);
	}
	return out;
}
/** The five zones of every group body plus the root bands, in viewport px. */
function zoneBoxes(api, g) {
	const root = api.element();
	if (!root) return [];
	const boxes = [];
	const tint = (hue) => ({
		position: "fixed",
		zIndex: ZONES_Z_INDEX,
		background: `hsl(${hue} 80% 50% / 0.18)`,
		outline: `1px dashed hsl(${hue} 80% 40% / 0.7)`,
		pointerEvents: "none",
		font: "10px/1.2 ui-monospace, monospace",
		color: `hsl(${hue} 80% 30%)`,
		padding: 2,
		boxSizing: "border-box"
	});
	for (const group of allGroups(api.getLayout())) {
		const body = Array.from(root.querySelectorAll("[data-dock-group-body]")).find((el) => el.getAttribute("data-dock-group-body") === group.id);
		if (!body) continue;
		const r = body.getBoundingClientRect();
		const bx = edgeBand(r.width, g);
		const by = edgeBand(r.height, g);
		boxes.push({
			key: `${group.id}-left`,
			label: "left",
			style: {
				...tint(210),
				left: r.left,
				top: r.top,
				width: bx,
				height: r.height
			}
		});
		boxes.push({
			key: `${group.id}-right`,
			label: "right",
			style: {
				...tint(210),
				left: r.right - bx,
				top: r.top,
				width: bx,
				height: r.height
			}
		});
		boxes.push({
			key: `${group.id}-top`,
			label: "top",
			style: {
				...tint(150),
				left: r.left + bx,
				top: r.top,
				width: r.width - 2 * bx,
				height: by
			}
		});
		boxes.push({
			key: `${group.id}-bottom`,
			label: "bottom",
			style: {
				...tint(150),
				left: r.left + bx,
				top: r.bottom - by,
				width: r.width - 2 * bx,
				height: by
			}
		});
		boxes.push({
			key: `${group.id}-center`,
			label: `${group.id} centre`,
			style: {
				...tint(40),
				left: r.left + bx,
				top: r.top + by,
				width: r.width - 2 * bx,
				height: r.height - 2 * by
			}
		});
	}
	const main = root.querySelector("[data-dock-main]")?.getBoundingClientRect();
	if (main && g.rootEdgePx > 0) {
		const e = g.rootEdgePx;
		boxes.push({
			key: "root-left",
			label: "",
			style: {
				...tint(0),
				left: main.left,
				top: main.top,
				width: e,
				height: main.height
			}
		});
		boxes.push({
			key: "root-right",
			label: "",
			style: {
				...tint(0),
				left: main.right - e,
				top: main.top,
				width: e,
				height: main.height
			}
		});
		boxes.push({
			key: "root-top",
			label: "",
			style: {
				...tint(0),
				left: main.left,
				top: main.top,
				width: main.width,
				height: e
			}
		});
		boxes.push({
			key: "root-bottom",
			label: "",
			style: {
				...tint(0),
				left: main.left,
				top: main.bottom - e,
				width: main.width,
				height: e
			}
		});
	}
	return boxes;
}
/** The inspector panel. Mount it next to the dock; it reads the dock only through `api`. */
function DockDevtools({ api, geometry, className }) {
	const [view, setView] = useState("tree");
	const [layout, setLayout] = useState(() => api?.getLayout() ?? null);
	const [log, setLog] = useState([]);
	const [, setTick] = useState(0);
	useEffect(() => {
		if (!api) return;
		setLayout(api.getLayout());
		let n = 0;
		return api.subscribe((next, action) => {
			setLayout(next);
			n += 1;
			const entry = {
				n,
				action,
				outline: layoutOutline(next)
			};
			setLog((prev) => [entry, ...prev].slice(0, 50));
		});
	}, [api]);
	useEffect(() => {
		if (view !== "zones") return;
		const bump = () => setTick((t) => t + 1);
		window.addEventListener("scroll", bump, true);
		window.addEventListener("resize", bump);
		return () => {
			window.removeEventListener("scroll", bump, true);
			window.removeEventListener("resize", bump);
		};
	}, [view]);
	if (!api || !layout) return null;
	const problems = checkInvariants(layout);
	const g = {
		...DEFAULT_ZONE_GEOMETRY,
		...geometry
	};
	const tabStyle = (on) => ({
		font: "inherit",
		padding: "1px 8px",
		border: "1px solid currentColor",
		borderRadius: 4,
		background: on ? "rgb(127 127 127 / 0.2)" : "transparent",
		color: "inherit",
		cursor: "pointer"
	});
	return /* @__PURE__ */ jsxs("section", {
		"data-dock-devtools": "",
		"aria-label": "Dock devtools",
		className,
		style: { font: "12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace" },
		children: [/* @__PURE__ */ jsxs("div", {
			role: "toolbar",
			"aria-label": "Devtools views",
			style: {
				display: "flex",
				gap: 4,
				marginBottom: 6
			},
			children: [VIEWS.map((v) => /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-pressed": view === v,
				"data-devtools-view": v,
				onClick: () => setView(v),
				style: tabStyle(view === v),
				children: v === "tree" ? "Tree" : v === "actions" ? `Actions (${log.length})` : "Zones"
			}, v)), /* @__PURE__ */ jsx("span", {
				"data-devtools-invariants": problems.length === 0 ? "ok" : "broken",
				style: {
					marginLeft: "auto",
					alignSelf: "center"
				},
				children: problems.length === 0 ? "invariants ok" : `${problems.length} invariant problem(s)`
			})]
		}), view === "tree" ? /* @__PURE__ */ jsx("pre", {
			"data-devtools-tree": "",
			tabIndex: 0,
			"aria-label": "Layout tree",
			style: {
				margin: 0,
				whiteSpace: "pre",
				overflow: "auto",
				maxHeight: 260
			},
			children: [...treeLines(layout), ...problems.map((p) => `! ${p}`)].join("\n")
		}) : view === "actions" ? /* @__PURE__ */ jsxs("ol", {
			"data-devtools-log": "",
			tabIndex: 0,
			"aria-label": "Actions log",
			style: {
				margin: 0,
				paddingLeft: 0,
				listStyle: "none",
				maxHeight: 260,
				overflow: "auto"
			},
			children: [log.length === 0 ? /* @__PURE__ */ jsx("li", { children: "No actions yet: drag a tab, resize a sash." }) : null, log.map((e) => /* @__PURE__ */ jsxs("li", {
				style: {
					padding: "2px 0",
					borderBottom: "1px solid rgb(127 127 127 / 0.2)"
				},
				children: [/* @__PURE__ */ jsxs("div", { children: [
					"#",
					e.n,
					" ",
					e.action.type
				] }), /* @__PURE__ */ jsx("div", {
					style: {
						opacity: .7,
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis"
					},
					title: e.outline,
					children: e.outline
				})]
			}, e.n))]
		}) : /* @__PURE__ */ jsxs("div", {
			"data-devtools-zones": "",
			children: [/* @__PURE__ */ jsx("p", {
				style: { margin: 0 },
				children: "Drop zones as the hit test sees them: blue left / right, green top / bottom, amber centre, red the dock's outer bands."
			}), zoneBoxes(api, g).map((b) => /* @__PURE__ */ jsx("div", {
				"data-devtools-zone": b.key,
				"aria-hidden": "true",
				style: b.style,
				children: b.label
			}, b.key))]
		})]
	});
}
//#endregion
export { DEVTOOLS_LOG_LIMIT, DockDevtools };
