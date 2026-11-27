"use client";
import { useOptionalTabsterContext } from "../context.js";
import { paletteFor } from "../palette.js";
import { moveGroup } from "../internal/move-group.js";
import * as React from "react";
import { allGroups } from "@kitora/dock";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { GripVertical } from "lucide-react";
import { DndProvider, useDraggable, useDroppable } from "@kitora/dnd";
//#region src/ui/arrange-overlay.tsx
/**
* <TabsterArrangeOverlay> — "edit layout" mode UI.
*
* Dims the dock contents and renders a draggable tile per group, each
* with 5 drop zones (top / right / bottom / left / center). Drag a
* tile onto another tile's zone → moves the source group to that
* position (the dock's `move-group`). The drag runs
* on the DnD kit (`@kitora/dnd`): mouse, touch and pen through its pointer
* sensor, and the keyboard (focus a tile, Space picks up, the arrows step
* through the other tiles' zones, Space drops, Escape cancels) with
* live-region announcements.
*
* The CSS dimming is opt-in: caller adds `tabster-arrange-mode` class
* to the Tabster root (or sets `data-arrange-mode` and styles it). The
* `applyDimClass` prop wires this automatically when given a ref to
* the Tabster root.
*/
/** The one list every tile belongs to, for `MoveOp.from`. */
const ARRANGE_CONTAINER = "tabster-arrange";
const DEFAULT_DIM = "bg-background/30 backdrop-blur-[1px]";
/** Edit-layout mode over the dock: dims it and draws one draggable tile per group, dropped on another tile's edge or center to move the group. */
function TabsterArrangeOverlay({ api: apiProp, hostRef: hostRefProp, namesStore: namesStoreProp, active, tabsterRootRef, dimClassName = DEFAULT_DIM }) {
	const ctx = useOptionalTabsterContext();
	const api = apiProp ?? ctx?.api ?? null;
	const hostRef = hostRefProp ?? ctx?.hostRef;
	const namesStore = namesStoreProp ?? ctx?.namesStore;
	if (!hostRef) throw new Error("[Tabster] <TabsterArrangeOverlay> needs a hostRef — pass one or wrap in <TabsterProvider> + <TabsterDockHost>.");
	if (!namesStore) throw new Error("[Tabster] <TabsterArrangeOverlay> needs a namesStore — pass one or wrap in <TabsterProvider>.");
	const resolvedRootRef = tabsterRootRef ?? hostRef;
	React.useEffect(() => {
		const el = resolvedRootRef?.current;
		if (!el) return;
		if (active) el.classList.add("tabster-arrange-mode");
		return () => el.classList.remove("tabster-arrange-mode");
	}, [active, resolvedRootRef]);
	const [version, bump] = React.useReducer((n) => n + 1, 0);
	React.useEffect(() => {
		if (!active || !api) return;
		const dock = api.raw();
		if (!dock) return;
		return dock.subscribe(() => bump());
	}, [active, api]);
	const [rects, setRects] = React.useState([]);
	React.useEffect(() => {
		if (!active) {
			setRects([]);
			return;
		}
		const measure = () => {
			const host = hostRef.current;
			const dock = api?.raw();
			if (!host || !dock) {
				setRects([]);
				return;
			}
			const hostRect = host.getBoundingClientRect();
			const elements = Array.from(host.querySelectorAll("[data-dock-group]"));
			const next = [];
			for (const g of allGroups(dock.getLayout())) {
				const el = elements.find((e) => e.getAttribute("data-dock-group") === g.id);
				if (!el) continue;
				const r = el.getBoundingClientRect();
				next.push({
					id: g.id,
					rect: {
						left: r.left - hostRect.left,
						top: r.top - hostRect.top,
						width: r.width,
						height: r.height
					},
					name: namesStore.getName(g.id) ?? g.id
				});
			}
			setRects(next);
		};
		measure();
		const onResize = () => measure();
		window.addEventListener("resize", onResize);
		const unsub = namesStore.subscribe(measure);
		return () => {
			window.removeEventListener("resize", onResize);
			unsub();
		};
	}, [
		active,
		api,
		hostRef,
		namesStore,
		version
	]);
	if (!active) return null;
	const onMove = (op) => {
		const sourceId = op.ids[0];
		const zone = zoneOf(op.to.container);
		if (!sourceId || !zone) return;
		moveGroup(api?.raw() ?? null, sourceId, zone.groupId, zone.direction);
	};
	return /* @__PURE__ */ jsx(DndProvider, {
		onMove,
		children: /* @__PURE__ */ jsxs("div", {
			className: "pointer-events-none absolute inset-0 z-20",
			children: [/* @__PURE__ */ jsx("div", { className: cn("absolute inset-0", dimClassName) }), rects.map((g, index) => /* @__PURE__ */ jsx(ArrangeTile, {
				group: g,
				index
			}, g.id))]
		})
	});
}
/**
* The five drop zones of a tile, as non-overlapping bands: top and bottom
* span the full width, left and right only the middle band between them,
* centre the inner half. Non-overlapping so a corner resolves to exactly one
* zone (the drop target is decided geometrically, not by paint order).
*/
const ZONES = [
	{
		dir: "top",
		style: "left-0 right-0 top-0 h-1/4",
		label: "above"
	},
	{
		dir: "bottom",
		style: "left-0 right-0 bottom-0 h-1/4",
		label: "below"
	},
	{
		dir: "left",
		style: "top-1/4 bottom-1/4 left-0 w-1/4",
		label: "left of"
	},
	{
		dir: "right",
		style: "top-1/4 bottom-1/4 right-0 w-1/4",
		label: "right of"
	},
	{
		dir: "center",
		style: "left-1/4 right-1/4 top-1/4 bottom-1/4",
		label: "into"
	}
];
/** Separator between a group id and a direction in a zone's target id. */
const ZONE_SEP = "::";
/** The droppable id of zone `dir` on tile `groupId`. */
function zoneId(groupId, dir) {
	return `${groupId}${ZONE_SEP}${dir}`;
}
/** Reads a zone id back into its group and direction; null for anything else. */
function zoneOf(id) {
	const at = id.lastIndexOf(ZONE_SEP);
	if (at < 0) return null;
	const groupId = id.slice(0, at);
	const zone = ZONES.find((z) => z.dir === id.slice(at + 2));
	return zone ? {
		groupId,
		direction: zone.dir
	} : null;
}
/** One group's tile: the draggable, with its five zones as drop targets. */
function ArrangeTile({ group, index }) {
	const palette = paletteFor(group.id);
	const drag = useDraggable({
		id: group.id,
		container: ARRANGE_CONTAINER,
		index,
		data: group.id
	});
	return /* @__PURE__ */ jsxs("div", {
		ref: drag.ref,
		tabIndex: 0,
		role: "button",
		"aria-label": `Move group ${group.name}`,
		className: cn("pointer-events-auto absolute flex cursor-grab items-center justify-center", "rounded-md border-2 border-dashed transition-colors active:cursor-grabbing", "border-border/70 bg-background/40 hover:border-primary/60 hover:bg-primary/[0.06]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"),
		style: {
			left: group.rect.left,
			top: group.rect.top,
			width: group.rect.width,
			height: group.rect.height
		},
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("pointer-events-none inline-flex items-center gap-2 rounded-full bg-background px-3 py-1.5 text-[13px] font-medium shadow ring-1", palette.chip),
			children: [
				/* @__PURE__ */ jsx(GripVertical, {
					size: 14,
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsx("span", { className: cn("size-2 rounded-full", palette.dot) }),
				group.name
			]
		}), ZONES.map((z) => /* @__PURE__ */ jsx(ArrangeZone, {
			hidden: drag.isDragging,
			groupId: group.id,
			dir: z.dir,
			style: z.style,
			label: `${z.label} ${group.name}`
		}, z.dir))]
	});
}
/** One drop zone; refuses its own tile's group, so a group never targets itself. */
function ArrangeZone({ hidden, groupId, dir, style, label }) {
	const drop = useDroppable({
		id: zoneId(groupId, dir),
		kind: "container",
		accept: (source) => source.id !== groupId
	});
	return /* @__PURE__ */ jsx("div", {
		ref: drop.ref,
		hidden,
		"data-dnd-label": label,
		className: cn("absolute transition-colors", style, drop.isOver ? "bg-primary/30 ring-2 ring-primary" : "bg-transparent")
	});
}
//#endregion
export { TabsterArrangeOverlay };
