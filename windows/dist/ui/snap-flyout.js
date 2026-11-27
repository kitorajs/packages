"use client";
import { DEFAULT_SNAP_LAYOUTS, DEFAULT_SNAP_ZONES, findZone } from "../core/snap.js";
import { useWindow } from "../react/parts.js";
import { useEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
//#region src/ui/snap-flyout.tsx
/** How long the pointer rests on the button before the panel opens, and how long it may leave before it closes. */
const FLYOUT_OPEN_DELAY_MS = 450;
/** How long the pointer may leave the button and panel before the panel closes, in ms. */
const FLYOUT_CLOSE_DELAY_MS = 250;
/** Gap between the button and the panel. */
const FLYOUT_GAP_PX = 6;
/** The macOS tile menu's layouts: halves, top and bottom, quarters, thirds. */
const MAC_SNAP_LAYOUTS = [
	{
		id: "halves",
		zones: ["left", "right"]
	},
	{
		id: "rows",
		zones: ["top", "bottom"]
	},
	{
		id: "quarters",
		zones: [
			"top-left",
			"top-right",
			"bottom-left",
			"bottom-right"
		]
	},
	{
		id: "thirds",
		zones: [
			"left-third",
			"center-third",
			"right-third"
		]
	}
];
/** Flyout variants: where the panel sits and how it is laid out. */
const FLYOUT_VARIANTS = ["windows", "mac"];
/** The panel alone (W36): every layout drawn to scale, each zone a button. Usable outside a window too (a toolbar, the gallery). */
function SnapLayoutsPanel({ layouts = DEFAULT_SNAP_LAYOUTS, zones = DEFAULT_SNAP_ZONES, variant = "windows", onPick, label, zoneLabel }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"aria-label": label,
		className: "dkw-flyout",
		"data-variant": variant,
		children: layouts.map((layout) => /* @__PURE__ */ jsx("div", {
			role: "group",
			"aria-label": layout.id,
			className: "dkw-layout",
			children: layout.zones.flatMap((id) => {
				const zone = findZone(zones, id);
				if (!zone) return [];
				const { x, y, width, height } = zone.rect;
				return [/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "dkw-zone",
					"aria-label": zoneLabel(id),
					"data-zone": id,
					onClick: () => onPick(id),
					style: {
						left: `calc(${x * 100}% + 2px)`,
						top: `calc(${y * 100}% + 2px)`,
						width: `calc(${width * 100}% - 4px)`,
						height: `calc(${height * 100}% - 4px)`
					}
				}, id)];
			})
		}, layout.id))
	});
}
/** A maximise button that opens the snap layouts flyout on hover or ArrowDown. */
function SnapMaximizeButton({ variant, layouts, className, keyshortcuts, children }) {
	const api = useWindow();
	const win = api.window;
	const button = useRef(null);
	const panel = useRef(null);
	const timer = useRef(null);
	const [at, setAt] = useState(null);
	const clear = () => {
		if (timer.current !== null) clearTimeout(timer.current);
		timer.current = null;
	};
	const show = () => {
		const r = button.current?.getBoundingClientRect();
		if (!r) return;
		setAt({
			top: r.bottom + FLYOUT_GAP_PX,
			left: r.left,
			right: r.right
		});
	};
	const close = (refocus) => {
		clear();
		setAt(null);
		if (refocus) button.current?.focus();
	};
	useEffect(() => clear, []);
	useEffect(() => {
		if (!at) return;
		const onKey = (e) => {
			if (e.key === "Escape") close(true);
		};
		const onDown = (e) => {
			const t = e.target;
			if (t instanceof Node && (panel.current?.contains(t) || button.current?.contains(t))) return;
			close(false);
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", onDown, true);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", onDown, true);
		};
	}, [at]);
	if (!win) return null;
	const label = win.state === "maximized" ? api.messages.restore(win.title) : api.messages.maximize(win.title);
	const viewWidth = typeof window === "undefined" ? 0 : window.innerWidth;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("button", {
		ref: button,
		type: "button",
		className,
		"aria-label": label,
		"aria-keyshortcuts": keyshortcuts,
		"aria-expanded": at !== null,
		"aria-haspopup": "true",
		"data-window-action": "maximize",
		disabled: !win.capabilities.maximizable,
		onClick: () => {
			close(false);
			api.toggleMaximize();
		},
		onPointerEnter: (e) => {
			if (e.pointerType !== "mouse") return;
			clear();
			timer.current = setTimeout(show, 450);
		},
		onPointerLeave: () => {
			clear();
			timer.current = setTimeout(() => close(false), 250);
		},
		onKeyDown: (e) => {
			if (e.key !== "ArrowDown") return;
			e.preventDefault();
			show();
			requestAnimationFrame(() => panel.current?.querySelector("button")?.focus());
		},
		children
	}), at ? createPortal(/* @__PURE__ */ jsx("div", {
		ref: panel,
		className: "dkw-pop",
		"data-testid": "snap-flyout",
		style: {
			position: "fixed",
			top: at.top,
			...variant === "mac" ? { left: at.left - 8 } : { right: Math.max(8, viewWidth - at.right) }
		},
		onPointerEnter: clear,
		onPointerLeave: () => {
			clear();
			timer.current = setTimeout(() => close(false), 250);
		},
		children: /* @__PURE__ */ jsx(SnapLayoutsPanel, {
			variant,
			layouts: layouts ?? (variant === "mac" ? MAC_SNAP_LAYOUTS : DEFAULT_SNAP_LAYOUTS),
			label: api.messages.snapLayouts(win.title),
			zoneLabel: api.messages.snapZone,
			onPick: (zone) => {
				close(true);
				api.snap(zone);
			}
		})
	}), document.body) : null] });
}
//#endregion
export { FLYOUT_CLOSE_DELAY_MS, FLYOUT_OPEN_DELAY_MS, FLYOUT_VARIANTS, MAC_SNAP_LAYOUTS, SnapLayoutsPanel, SnapMaximizeButton };
