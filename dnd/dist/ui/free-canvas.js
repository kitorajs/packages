"use client";
import { lockAxis, magneticSnap, restrictToBounds, snapToGrid } from "../core/modifiers.js";
import { KEYBOARD_MODE_ATTR, KEYBOARD_STEP_ATTR } from "../dom/env.js";
import { toRect } from "../dom/measure.js";
import "../dom/keyboard-sensor.js";
import { DndProvider, useDraggable, useDroppable } from "../react/kit.js";
import { useCallback, useId, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/free-canvas.tsx
/** Distance in px within which `magnet` points pull the item's top-left corner (D82). */
const MAGNET_RADIUS = 16;
function CanvasItem({ item, canvas, index, props }) {
	const id = props.getId(item);
	const { ref, isDragging } = useDraggable({
		id,
		container: canvas,
		index,
		data: id
	});
	const at = props.getPosition(item);
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "button",
		"data-item": id,
		tabIndex: 0,
		style: {
			left: at.x,
			top: at.y
		},
		className: "absolute cursor-grab rounded-md border bg-card px-2 py-1 text-[13px] shadow-xs select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[dnd-source]:z-10 data-[dnd-source]:shadow-md",
		children: props.renderItem(item, { isDragging })
	});
}
function Surface({ items, canvas, props, surfaceRef }) {
	const { ref } = useDroppable({
		id: canvas,
		kind: "container",
		sticky: true
	});
	const attach = useCallback((el) => {
		surfaceRef.current = el;
		return ref(el);
	}, [ref, surfaceRef]);
	const zoom = props.zoom ?? 1;
	const grid = props.grid ?? 0;
	const background = grid > 0 ? {
		backgroundImage: "radial-gradient(circle, var(--border) 1px, transparent 1px)",
		backgroundSize: `${grid}px ${grid}px`
	} : void 0;
	return /* @__PURE__ */ jsx("div", {
		ref: attach,
		role: "group",
		"aria-label": props.label,
		[KEYBOARD_MODE_ATTR]: "free",
		[KEYBOARD_STEP_ATTR]: String(grid > 0 ? grid * zoom : 8),
		"data-canvas": canvas,
		style: {
			width: props.width,
			height: props.height,
			scale: zoom === 1 ? void 0 : `${zoom}`,
			transformOrigin: "0 0",
			...background
		},
		className: "relative rounded-lg border bg-muted/20",
		children: items.map((item, index) => /* @__PURE__ */ jsx(CanvasItem, {
			item,
			canvas,
			index,
			props
		}, props.getId(item)))
	});
}
/** The free-positioning surface; see the file header. */
function FreeCanvas(props) {
	const canvas = useId();
	const [own, setOwn] = useState(props.defaultItems ?? []);
	const items = props.items ?? own;
	const surfaceRef = useRef(null);
	/** The last drag offset in screen px, after modifiers: what the drop applies. */
	const offset = useRef({
		x: 0,
		y: 0
	});
	const zoom = props.zoom ?? 1;
	const latest = useRef({
		props,
		items,
		zoom
	});
	latest.current = {
		props,
		items,
		zoom
	};
	const [modifiers] = useState(() => {
		const pipeline = (input) => {
			const { props: p, zoom: z } = latest.current;
			const steps = [];
			const surface = surfaceRef.current;
			if (p.magnet && p.magnet.length > 0 && surface) {
				const box = toRect(surface.getBoundingClientRect());
				const points = p.magnet.map((m) => ({
					x: box.left + m.x * z,
					y: box.top + m.y * z
				}));
				steps.push(magneticSnap({
					points: () => points,
					radius: 16,
					anchor: "top-left"
				}));
			} else if (p.grid && p.grid > 0) steps.push(snapToGrid(p.grid * z));
			if (p.lockAxis) steps.push(lockAxis(p.lockAxis));
			steps.push(restrictToBounds(() => surfaceRef.current ? toRect(surfaceRef.current.getBoundingClientRect()) : null));
			return steps.reduce((transform, step) => step({
				...input,
				transform
			}), input.transform);
		};
		return [pipeline];
	});
	const onMove = (op) => {
		const { props: p, items: current, zoom: z } = latest.current;
		const moved = new Set(op.ids);
		const d = offset.current;
		const next = current.map((item) => {
			if (!moved.has(p.getId(item))) return item;
			const at = p.getPosition(item);
			return p.setPosition(item, {
				x: Math.round(at.x + d.x / z),
				y: Math.round(at.y + d.y / z)
			});
		});
		if (p.items === void 0) setOwn(next);
		p.onItemsChange?.(next, op);
	};
	const track = (state) => {
		offset.current = state.transform;
		props.providerProps?.onDragMove?.(state);
	};
	return /* @__PURE__ */ jsx("div", {
		className: cn("overflow-auto", props.className),
		children: /* @__PURE__ */ jsx(DndProvider, {
			...props.providerProps,
			modifiers: [...props.providerProps?.modifiers ?? [], ...modifiers],
			presentation: props.providerProps?.presentation ?? {
				feedback: "move",
				indicator: "none"
			},
			onDragMove: track,
			onMove,
			children: /* @__PURE__ */ jsx(Surface, {
				items,
				canvas,
				props,
				surfaceRef
			})
		})
	});
}
//#endregion
export { FreeCanvas, MAGNET_RADIUS };
