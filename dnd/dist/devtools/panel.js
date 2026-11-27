"use client";
import { IDLE_DRAG_STATE } from "../react/select.js";
import { useDnd } from "../react/kit.js";
import { DEVTOOLS_TARGET_ATTR, appendTimeline, formatOp, modifierTrace, timelineText } from "./model.js";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/panel.tsx
/** The panel's marker attribute: the production-bundle check looks for it (it must appear in this file only). */
/** Secondary text: GrayText on Canvas is under 4.5:1 in light themes, so labels mix CanvasText into Canvas instead (still system colours). */
const MUTED_TEXT = "color-mix(in srgb, CanvasText 65%, Canvas)";
const PANEL_ATTR = "data-dnd-devtools-panel";
/** Hits listed at once, best first. */
const VISIBLE_HITS = 6;
/** Above the drag preview's layer, so the overlay is never covered by what it describes. */
const LAYER = "var(--dnd-layer-devtools, 2147483000)";
const CORNER_STYLE = {
	"bottom-right": {
		right: 8,
		bottom: 8
	},
	"bottom-left": {
		left: 8,
		bottom: 8
	},
	"top-right": {
		right: 8,
		top: 8
	},
	"top-left": {
		left: 8,
		top: 8
	}
};
const PANEL_STYLE = {
	position: "fixed",
	zIndex: LAYER,
	width: 300,
	maxHeight: "60vh",
	overflow: "auto",
	font: "11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace",
	fontVariantNumeric: "tabular-nums",
	color: "CanvasText",
	background: "Canvas",
	border: "1px solid GrayText",
	borderRadius: 6,
	boxShadow: "0 4px 16px rgb(0 0 0 / 0.2)"
};
const noopSubscribe = () => () => {};
const idle = () => IDLE_DRAG_STATE;
/** A row of the panel: a muted label and a value. */
function Row({ label, children }) {
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			gap: 6,
			padding: "1px 8px"
		},
		children: [/* @__PURE__ */ jsx("span", {
			style: {
				color: MUTED_TEXT,
				minWidth: 64
			},
			children: label
		}), /* @__PURE__ */ jsx("span", {
			style: { overflowWrap: "anywhere" },
			children
		})]
	});
}
/** Re-renders on scroll and resize (one per frame), so the target boxes follow the page while idle too. */
function useLayoutTick(enabled) {
	const [, setTick] = useState(0);
	useEffect(() => {
		if (!enabled) return void 0;
		let frame = 0;
		const bump = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				setTick((n) => n + 1);
			});
		};
		window.addEventListener("scroll", bump, {
			capture: true,
			passive: true
		});
		window.addEventListener("resize", bump);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", bump, true);
			window.removeEventListener("resize", bump);
		};
	}, [enabled]);
}
/** The outlines of every registered target; see the file header. */
function TargetBoxes({ dnd, state, hits }) {
	return /* @__PURE__ */ jsx(Fragment, { children: dnd.droppables().map(({ id, el }) => {
		const r = el.getBoundingClientRect();
		const over = state.over?.id === id;
		const hit = hits.has(id);
		return /* @__PURE__ */ jsx("div", {
			[DEVTOOLS_TARGET_ATTR]: id,
			"data-state": over ? "over" : hit ? "hit" : "idle",
			style: {
				position: "fixed",
				zIndex: LAYER,
				left: r.left,
				top: r.top,
				width: r.width,
				height: r.height,
				pointerEvents: "none",
				boxSizing: "border-box",
				outline: over ? "2px solid Highlight" : "1px dashed GrayText",
				outlineOffset: -1,
				background: over ? "color-mix(in srgb, Highlight 18%, transparent)" : hit ? "color-mix(in srgb, Highlight 8%, transparent)" : "transparent"
			},
			children: /* @__PURE__ */ jsx("span", {
				style: {
					position: "absolute",
					right: 2,
					top: 0,
					padding: "0 2px",
					font: `${over ? 700 : 400} 9px ui-monospace, monospace`,
					color: "CanvasText",
					background: "Canvas"
				},
				children: id
			})
		}, id);
	}) });
}
/** The overlay itself; `DndDevtools` (./index.tsx) loads it in development only. */
function DndDevtoolsPanel({ dnd: given, trace, corner = "bottom-right", showTargets: initialTargets = true, collapsed: initialCollapsed = false }) {
	const fromProvider = useDnd();
	const dnd = given === void 0 ? fromProvider : given;
	const state = useSyncExternalStore(dnd ? dnd.engine.subscribe : noopSubscribe, dnd ? dnd.engine.getState : idle, idle);
	const [timeline, setTimeline] = useState([]);
	const [targets, setTargets] = useState(initialTargets);
	const [collapsed, setCollapsed] = useState(initialCollapsed);
	useLayoutTick(targets);
	useLayoutEffect(() => {
		if (!dnd) return void 0;
		const log = (event, payload) => setTimeline((lines) => appendTimeline(lines, event, timelineText(event, payload)));
		return dnd.engine.monitor({
			onDragPending: (s) => log("pending", s),
			onDragAbort: (source) => log("abort", source),
			onDragStart: (s) => log("start", s),
			onDragOver: (s) => log("over", s),
			onDragEnd: (e) => log("end", e)
		});
	}, [dnd]);
	if (!dnd) return null;
	const hits = trace && state.phase !== "idle" ? trace.hits() : [];
	const hitIds = new Set(hits.map((h) => h.id));
	const mods = modifierTrace(state);
	const source = state.source;
	return /* @__PURE__ */ jsxs(Fragment, { children: [targets ? /* @__PURE__ */ jsx(TargetBoxes, {
		dnd,
		state,
		hits: hitIds
	}) : null, /* @__PURE__ */ jsxs("div", {
		[PANEL_ATTR]: "",
		"data-phase": state.phase,
		role: "region",
		"aria-label": "Drag and drop devtools",
		style: {
			...PANEL_STYLE,
			...CORNER_STYLE[corner]
		},
		children: [/* @__PURE__ */ jsxs("div", {
			style: {
				display: "flex",
				alignItems: "center",
				gap: 6,
				padding: "4px 8px",
				borderBottom: collapsed ? "none" : "1px solid GrayText"
			},
			children: [
				/* @__PURE__ */ jsx("strong", { children: "dnd" }),
				/* @__PURE__ */ jsx("span", {
					"data-devtools-field": "phase",
					style: { color: state.phase === "idle" ? MUTED_TEXT : "Highlight" },
					children: state.phase
				}),
				/* @__PURE__ */ jsx("span", { style: { flex: 1 } }),
				/* @__PURE__ */ jsxs("label", {
					style: {
						display: "flex",
						gap: 3,
						alignItems: "center"
					},
					children: [/* @__PURE__ */ jsx("input", {
						type: "checkbox",
						checked: targets,
						onChange: (e) => setTargets(e.target.checked)
					}), "targets"]
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setCollapsed((c) => !c),
					"aria-expanded": !collapsed,
					style: {
						font: "inherit",
						padding: "0 4px"
					},
					children: collapsed ? "+" : "−"
				})
			]
		}), collapsed ? null : /* @__PURE__ */ jsxs("div", {
			style: { padding: "4px 0" },
			children: [
				/* @__PURE__ */ jsx(Row, {
					label: "source",
					children: source ? `${source.ids.join(", ")} · ${source.kind} · ${source.container}#${source.index}` : "—"
				}),
				/* @__PURE__ */ jsx(Row, {
					label: "over",
					children: /* @__PURE__ */ jsx("span", {
						"data-devtools-field": "over",
						children: state.over ? `${state.over.id} · ${state.over.position}` : "—"
					})
				}),
				/* @__PURE__ */ jsx(Row, {
					label: "operation",
					children: state.operation
				}),
				/* @__PURE__ */ jsx(Row, {
					label: "pointer",
					children: state.pointer ? `${Math.round(state.pointer.x)}, ${Math.round(state.pointer.y)}` : "—"
				}),
				/* @__PURE__ */ jsx(Row, {
					label: "modifiers",
					children: /* @__PURE__ */ jsx("span", {
						"data-devtools-field": "modifiers",
						children: mods ? `${Math.round(mods.raw.x)}, ${Math.round(mods.raw.y)} → ${Math.round(mods.applied.x)}, ${Math.round(mods.applied.y)}${mods.modified ? " (modified)" : ""}` : "—"
					})
				}),
				/* @__PURE__ */ jsx(Row, {
					label: "projection",
					children: state.projection ? formatOp(state.projection) : "—"
				}),
				trace ? /* @__PURE__ */ jsx(Row, {
					label: "hits",
					children: /* @__PURE__ */ jsx("span", {
						"data-devtools-field": "hits",
						children: hits.length ? hits.slice(0, VISIBLE_HITS).map((h) => `${h.id} ${Number(h.value.toFixed(2))}`).join(" · ") : "—"
					})
				}) : null,
				/* @__PURE__ */ jsxs(Row, {
					label: "registry",
					children: [
						dnd.draggables().length,
						" draggables · ",
						dnd.droppables().length,
						" targets"
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					style: {
						borderTop: "1px solid GrayText",
						marginTop: 4,
						padding: "4px 8px 0"
					},
					children: [/* @__PURE__ */ jsx("div", {
						style: { color: MUTED_TEXT },
						children: "timeline"
					}), /* @__PURE__ */ jsx("ol", {
						"data-devtools-field": "timeline",
						style: {
							margin: 0,
							padding: 0,
							listStyle: "none"
						},
						children: timeline.slice(-10).map((line) => /* @__PURE__ */ jsxs("li", {
							"data-event": line.event,
							children: [
								line.seq,
								". ",
								line.text
							]
						}, line.seq))
					})]
				})
			]
		})]
	})] });
}
//#endregion
export { DndDevtoolsPanel as default };
