"use client";
import { PANEL_ATTR } from "../dom/keep-alive.js";
import { BORDER_NAMES } from "./commands.js";
import { panelDomId, tabDomId, useDockContext } from "./context.js";
import { DOCK_DRAG_TYPES, PANEL_DRAG_TYPE, borderContainerId, borderTargetId } from "./drop.js";
import { useDroppable, useSortable } from "@kitora/dnd";
import { useEffect, useLayoutEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/border.tsx
/** Smallest open view, px: below it a side bar is unusable (the sash and the keyboard both stop here). */
const BORDER_MIN_PX = 120;
/** Largest open view, px. */
const BORDER_MAX_PX = 900;
/** Keyboard step of a border sash, px (Shift: five steps). */
const BORDER_KEY_STEP_PX = 10;
const isColumn = (side) => side === "left" || side === "right";
function BarButton({ panel, side, index, border, icon, onBarKeyDown }) {
	const { api, parts, idPrefix, layout } = useDockContext();
	const open = border.open === panel.id;
	const fixed = layout.locked === true || panel.draggable === false;
	const { ref, isDragging } = useSortable({
		id: panel.id,
		container: borderContainerId(side),
		index,
		data: panel.id,
		type: PANEL_DRAG_TYPE,
		accepts: DOCK_DRAG_TYPES,
		axis: isColumn(side) ? "y" : "x",
		disabled: fixed
	});
	const toggle = () => void api.setBorder(side, { open: open ? null : panel.id });
	const { BorderTab } = parts;
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "tab",
		id: tabDomId(idPrefix, panel.id),
		"aria-selected": open,
		"aria-controls": open ? panelDomId(idPrefix, panel.id) : void 0,
		"aria-label": panel.title,
		tabIndex: open || border.open === null && index === 0 ? 0 : -1,
		title: panel.title,
		"data-dock-border-tab": panel.id,
		"data-active": open ? "" : void 0,
		"data-dragging": isDragging ? "" : void 0,
		onClick: toggle,
		onKeyDown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				toggle();
				return;
			}
			onBarKeyDown(e);
		},
		children: /* @__PURE__ */ jsx(BorderTab, {
			panel,
			side,
			isOpen: open,
			icon
		})
	});
}
/** The sash on a view's inner edge: pointer drag writes the size straight to the element and commits once (DK113's rule); arrows, Shift, Home and End from the keyboard. */
function BorderSash({ side, sizePx, area, label }) {
	const { api } = useDockContext();
	const column = isColumn(side);
	const sign = side === "left" || side === "top" ? 1 : -1;
	const clamp = (v) => Math.min(900, Math.max(120, Math.round(v)));
	const onPointerDown = (e) => {
		if (e.button !== 0) return;
		e.preventDefault();
		const el = e.currentTarget;
		el.setPointerCapture(e.pointerId);
		const start = column ? e.clientX : e.clientY;
		const mirror = column && el.ownerDocument.defaultView?.getComputedStyle(el).direction === "rtl" ? -1 : 1;
		let next = sizePx;
		const move = (ev) => {
			next = clamp(sizePx + mirror * sign * ((column ? ev.clientX : ev.clientY) - start));
			const target = area.current;
			if (target) target.style[column ? "width" : "height"] = `${next}px`;
			el.setAttribute("aria-valuenow", String(next));
		};
		const up = () => {
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointercancel", up);
			api.setBorder(side, { sizePx: next });
		};
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
		el.addEventListener("pointercancel", up);
	};
	const onKeyDown = (e) => {
		const step = e.shiftKey ? 50 : BORDER_KEY_STEP_PX;
		const grow = column ? side === "left" ? "ArrowRight" : "ArrowLeft" : side === "top" ? "ArrowDown" : "ArrowUp";
		const shrink = column ? side === "left" ? "ArrowLeft" : "ArrowRight" : side === "top" ? "ArrowUp" : "ArrowDown";
		let next = null;
		if (e.key === grow) next = sizePx + step;
		else if (e.key === shrink) next = sizePx - step;
		else if (e.key === "Home") next = 120;
		else if (e.key === "End") next = 900;
		if (next === null) return;
		e.preventDefault();
		api.setBorder(side, { sizePx: clamp(next) });
	};
	return /* @__PURE__ */ jsx("div", {
		role: "separator",
		tabIndex: 0,
		"aria-label": `Resize ${label}`,
		"aria-orientation": column ? "vertical" : "horizontal",
		"aria-valuenow": sizePx,
		"aria-valuemin": 120,
		"aria-valuemax": 900,
		"data-dock-border-sash": side,
		"data-orientation": column ? "horizontal" : "vertical",
		onPointerDown,
		onKeyDown
	});
}
/** The open view: header, the attached panel elements, the sash; parks its panels when it collapses. */
function BorderArea({ side, border, panel }) {
	const { api, parts, host, mounted, idPrefix } = useDockContext();
	const areaRef = useRef(null);
	const bodyRef = useRef(null);
	const unpinned = panel.viewMode === "unpinned";
	const column = isColumn(side);
	const mountedHere = border.panels.filter((id) => mounted.has(id)).join("\n");
	useLayoutEffect(() => {
		const body = bodyRef.current;
		if (!host || !body) return;
		for (const id of mountedHere ? mountedHere.split("\n") : []) {
			host.attach(id, body);
			const el = host.elementFor(id);
			el.id = panelDomId(idPrefix, id);
			el.setAttribute("role", "tabpanel");
			el.setAttribute("aria-labelledby", tabDomId(idPrefix, id));
			el.tabIndex = 0;
			el.hidden = id !== border.open;
		}
	}, [
		host,
		mountedHere,
		border.open,
		idPrefix
	]);
	useLayoutEffect(() => {
		const body = bodyRef.current;
		return () => {
			if (!host || !body) return;
			const ids = Array.from(body.children, (el) => el.getAttribute(PANEL_ATTR));
			for (const id of ids) if (id !== null) host.park(id);
		};
	}, [host]);
	useEffect(() => {
		const area = areaRef.current;
		if (!unpinned || !area) return;
		const section = area.closest("[data-dock-border]");
		const doc = area.ownerDocument;
		const onPress = (e) => {
			if (section && e.target instanceof Node && !section.contains(e.target)) api.setBorder(side, { open: null });
		};
		doc.addEventListener("pointerdown", onPress, true);
		return () => doc.removeEventListener("pointerdown", onPress, true);
	}, [
		unpinned,
		api,
		side
	]);
	const hide = () => {
		api.setBorder(side, { open: null });
		areaRef.current?.ownerDocument.getElementById(tabDomId(idPrefix, panel.id))?.focus();
	};
	const { BorderHeader } = parts;
	return /* @__PURE__ */ jsxs("div", {
		ref: areaRef,
		role: "group",
		"data-dock-border-area": side,
		"data-unpinned": unpinned ? "" : void 0,
		style: column ? { width: border.sizePx } : { height: border.sizePx },
		onKeyDown: (e) => {
			if (e.key === "Escape" && unpinned && !e.defaultPrevented) {
				e.preventDefault();
				hide();
			}
		},
		onBlur: (e) => {
			const section = e.currentTarget.closest("[data-dock-border]");
			if (unpinned && e.relatedTarget instanceof Node && section && !section.contains(e.relatedTarget)) api.setBorder(side, { open: null });
		},
		children: [
			column ? /* @__PURE__ */ jsx(BorderHeader, {
				panel,
				side,
				inline: false,
				unpinned,
				togglePin: () => void api.setViewMode(panel.id, unpinned ? "docked" : "unpinned"),
				hide
			}) : null,
			/* @__PURE__ */ jsx("div", {
				"data-dock-border-body": "",
				children: /* @__PURE__ */ jsx("div", {
					ref: bodyRef,
					"data-dock-group-panels": ""
				})
			}),
			/* @__PURE__ */ jsx(BorderSash, {
				side,
				sizePx: border.sizePx,
				area: areaRef,
				label: panel.title
			})
		]
	});
}
/** One border: its bar and, when a view is open, the view (DK47–DK49). Renders nothing for a side without a border. */
function BorderView({ side }) {
	const { layout, api, parts, panels: registry, idPrefix, label } = useDockContext();
	const border = layout.borders?.[side];
	const { ref, isOver } = useDroppable({
		id: borderTargetId(side),
		kind: "container",
		accepts: DOCK_DRAG_TYPES,
		disabled: layout.locked === true
	});
	const barRef = useRef(null);
	if (!border) return null;
	const views = border.panels.flatMap((id) => {
		const p = layout.panels[id];
		return p ? [p] : [];
	});
	const open = border.open ? layout.panels[border.open] : void 0;
	const column = isColumn(side);
	const name = BORDER_NAMES[side];
	const { BorderHeader } = parts;
	const onKeyDown = (e) => {
		const tabs = [...barRef.current?.querySelectorAll("[data-dock-border-tab]") ?? []];
		const at = tabs.findIndex((t) => t === e.target);
		if (at < 0) return;
		const rtl = !column && barRef.current?.ownerDocument.defaultView?.getComputedStyle(barRef.current).direction === "rtl";
		const prev = column ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
		const next = column ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
		let to = null;
		if (e.key === prev) to = (at - 1 + tabs.length) % tabs.length;
		else if (e.key === next) to = (at + 1) % tabs.length;
		else if (e.key === "Home") to = 0;
		else if (e.key === "End") to = tabs.length - 1;
		if (to === null) return;
		e.preventDefault();
		tabs[to]?.focus();
	};
	return /* @__PURE__ */ jsxs("section", {
		ref,
		role: "region",
		"aria-label": `${label} ${name}`,
		"data-kb-region": "dock-border",
		"data-dock-border": side,
		"data-dock-border-drop": side,
		"data-open": open ? "" : void 0,
		"data-over": isOver ? "" : void 0,
		children: [/* @__PURE__ */ jsxs("div", {
			"data-dock-border-head": side,
			children: [/* @__PURE__ */ jsx("div", {
				ref: barRef,
				role: "tablist",
				"aria-label": `${name} views`,
				"aria-orientation": column ? "vertical" : "horizontal",
				"data-dock-border-bar": side,
				id: `${idPrefix}border-${side}`,
				children: views.map((p, i) => /* @__PURE__ */ jsx(BarButton, {
					panel: p,
					side,
					index: i,
					border,
					icon: registry[p.component]?.icon ?? null,
					onBarKeyDown: onKeyDown
				}, p.id))
			}), open && !column ? /* @__PURE__ */ jsx(BorderHeader, {
				panel: open,
				side,
				inline: true,
				unpinned: open.viewMode === "unpinned",
				togglePin: () => void api.setViewMode(open.id, open.viewMode === "unpinned" ? "docked" : "unpinned"),
				hide: () => {
					api.setBorder(side, { open: null });
					barRef.current?.ownerDocument.getElementById(tabDomId(idPrefix, open.id))?.focus();
				}
			}) : null]
		}), open ? /* @__PURE__ */ jsx(BorderArea, {
			side,
			border,
			panel: open
		}) : null]
	});
}
//#endregion
export { BORDER_MAX_PX, BORDER_MIN_PX, BorderView };
