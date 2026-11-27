"use client";
import { DEFAULT_SNAP_ZONES, zoneRect } from "../core/snap.js";
import { useWindowsContext } from "../react/context.js";
import { useDesktopSnapshot } from "../react/hooks.js";
import { useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/panel.tsx
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const PANEL = {
	marginTop: 6,
	font: `11px/1.4 ${MONO}`,
	border: "1px solid rgb(127 127 127 / 0.35)",
	borderRadius: 8,
	padding: 8,
	overflowX: "auto"
};
const CELL = {
	padding: "2px 8px 2px 0",
	textAlign: "left",
	whiteSpace: "nowrap",
	fontVariantNumeric: "tabular-nums"
};
const HEAD = {
	...CELL,
	opacity: .65,
	fontWeight: 500
};
/** The zone outlines paint above everything on the page, overlays included: a debugging aid, never content. */
const DEVTOOLS_OVERLAY_Z = 2147483e3;
const fmt = (r) => r ? `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}` : "—";
/** Flags and relations worth seeing at a glance. */
function notes(w) {
	return [
		w.focused ? "focused" : null,
		w.modal !== "none" ? `modal:${w.modal}` : null,
		w.blockedBy ? `blocked by ${w.blockedBy}` : null,
		w.owner ? `owner ${w.owner}` : null,
		w.collapsed ? "collapsed" : null,
		w.hidden ? "hidden" : null,
		w.attention ? "attention" : null
	].filter(Boolean).join(" · ");
}
/** Outlines of the snap zones over the desktop element, fixed to its box on screen. */
function ZoneOverlay({ workArea }) {
	const { binding } = useWindowsContext();
	const desktop = binding?.element ?? null;
	const [box, setBox] = useState(null);
	useEffect(() => {
		if (!desktop) return;
		const update = () => setBox(desktop.getBoundingClientRect());
		update();
		const view = desktop.ownerDocument.defaultView;
		view?.addEventListener("scroll", update, true);
		view?.addEventListener("resize", update);
		return () => {
			view?.removeEventListener("scroll", update, true);
			view?.removeEventListener("resize", update);
		};
	}, [desktop]);
	if (!box) return null;
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": "true",
		"data-windows-devtools-zones": "",
		style: {
			position: "fixed",
			left: box.left,
			top: box.top,
			width: box.width,
			height: box.height,
			pointerEvents: "none",
			zIndex: DEVTOOLS_OVERLAY_Z
		},
		children: DEFAULT_SNAP_ZONES.map((zone) => {
			const r = zoneRect(zone, workArea);
			return /* @__PURE__ */ jsx("div", {
				style: {
					position: "absolute",
					left: r.left,
					top: r.top,
					width: r.width,
					height: r.height,
					outline: "1px dashed rgb(236 72 153 / 0.8)",
					outlineOffset: -1
				},
				children: /* @__PURE__ */ jsx("span", {
					style: {
						font: `10px ${MONO}`,
						background: "rgb(236 72 153)",
						color: "#fff",
						padding: "0 3px"
					},
					children: zone.id
				})
			}, zone.id);
		})
	});
}
/** The panel: one table row per window, top of the paint order first. */
function WindowsDevtoolsPanel() {
	const snapshot = useDesktopSnapshot();
	const [zones, setZones] = useState(false);
	const byId = new Map(snapshot.windows.map((w) => [w.id, w]));
	const painted = snapshot.order.toReversed().flatMap((id) => {
		const w = byId.get(id);
		return w ? [w] : [];
	});
	return /* @__PURE__ */ jsxs("div", {
		style: PANEL,
		"data-windows-devtools-panel": "",
		role: "region",
		"aria-label": "Window devtools",
		children: [
			/* @__PURE__ */ jsxs("div", {
				style: {
					display: "flex",
					gap: 12,
					flexWrap: "wrap",
					marginBottom: 6
				},
				children: [
					/* @__PURE__ */ jsxs("span", { children: ["windows ", snapshot.windows.length] }),
					/* @__PURE__ */ jsxs("span", { children: ["focused ", snapshot.focused ?? "—"] }),
					/* @__PURE__ */ jsxs("span", { children: ["mode ", snapshot.mode ? `${snapshot.mode.kind} ${snapshot.mode.id}` : "—"] }),
					/* @__PURE__ */ jsxs("span", { children: ["work area ", fmt(snapshot.workArea)] }),
					/* @__PURE__ */ jsxs("label", {
						style: {
							display: "inline-flex",
							gap: 4,
							alignItems: "center"
						},
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: zones,
							onChange: (e) => setZones(e.target.checked),
							"data-devtools-zones-toggle": ""
						}), "snap zones"]
					})
				]
			}),
			/* @__PURE__ */ jsxs("table", {
				style: { borderCollapse: "collapse" },
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: [
					"z",
					"id",
					"title",
					"state",
					"zone",
					"frame",
					"tier",
					"notes"
				].map((h) => /* @__PURE__ */ jsx("th", {
					style: HEAD,
					children: h
				}, h)) }) }), /* @__PURE__ */ jsx("tbody", { children: painted.map((w) => /* @__PURE__ */ jsxs("tr", {
					"data-devtools-window": w.id,
					children: [
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: w.z ?? "—"
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: w.id
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: w.title
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: w.state
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: w.zone ?? "—"
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: fmt(w.frame)
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: w.tier
						}),
						/* @__PURE__ */ jsx("td", {
							style: CELL,
							children: notes(w)
						})
					]
				}, w.id)) })]
			}),
			/* @__PURE__ */ jsxs("div", {
				style: { marginTop: 6 },
				children: ["MRU: ", snapshot.mru.map((id) => byId.get(id)?.title ?? id).join(" → ") || "—"]
			}),
			zones ? /* @__PURE__ */ jsx(ZoneOverlay, { workArea: snapshot.workArea }) : null
		]
	});
}
//#endregion
export { WindowsDevtoolsPanel as default };
