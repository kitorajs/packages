"use client";
import { boundsOf, nodeRect } from "../core/geometry.js";
import { centerOn, visibleRect } from "../core/viewport.js";
import { useFlowView } from "./use-flow.js";
import { useRef } from "react";
//#region src/react/use-minimap.ts
/** Room the minimap leaves around the graph, in flow units. */
const MINIMAP_PAD = 40;
/** The minimap hides on a pane narrower than this many minimap widths (a phone), where it would cover the graph. */
const MINIMAP_MIN_PANE_RATIO = 2.4;
/** Must be rendered inside `Flow.Root` (or `FlowCanvas`). */
function useMiniMap({ width = 180, height = 120, minPaneRatio = MINIMAP_MIN_PANE_RATIO } = {}) {
	const flow = useFlowView();
	const dragging = useRef(false);
	const { graph, sizes, viewport, selection } = flow.state;
	const pane = flow.paneSize();
	const measured = pane.width > 0;
	const view = visibleRect(viewport, pane.width, pane.height);
	const rects = graph.nodes.map((n) => nodeRect(n, sizes));
	const content = boundsOf(measured ? [...rects, view] : rects) ?? {
		x: 0,
		y: 0,
		width: 1,
		height: 1
	};
	const bounds = {
		x: content.x - 40,
		y: content.y - 40,
		width: content.width + 80,
		height: content.height + 80
	};
	const scale = Math.min(width / bounds.width, height / bounds.height);
	const offset = {
		x: (width - bounds.width * scale) / 2 - bounds.x * scale,
		y: (height - bounds.height * scale) / 2 - bounds.y * scale
	};
	const toMap = (r) => ({
		x: r.x * scale + offset.x,
		y: r.y * scale + offset.y,
		width: r.width * scale,
		height: r.height * scale
	});
	const selected = new Set(selection.nodes);
	const moveTo = (e) => {
		const r = e.currentTarget.getBoundingClientRect();
		const p = {
			x: (e.clientX - r.left - offset.x) / scale,
			y: (e.clientY - r.top - offset.y) / scale
		};
		flow.setViewport(centerOn(viewport, p, pane.width, pane.height));
	};
	return {
		visible: !measured || pane.width >= width * minPaneRatio,
		width,
		height,
		nodes: graph.nodes.flatMap((node, i) => {
			const r = rects[i];
			return r ? [{
				node,
				rect: toMap(r),
				selected: selected.has(node.id)
			}] : [];
		}),
		view: measured ? toMap(view) : void 0,
		handlers: {
			onPointerDown: (e) => {
				dragging.current = true;
				e.currentTarget.setPointerCapture(e.pointerId);
				moveTo(e);
			},
			onPointerMove: (e) => {
				if (dragging.current) moveTo(e);
			},
			onPointerUp: () => {
				dragging.current = false;
			}
		}
	};
}
//#endregion
export { MINIMAP_MIN_PANE_RATIO, MINIMAP_PAD, useMiniMap };
