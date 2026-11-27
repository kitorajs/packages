"use client";
import { boundsOf, nodeRect } from "../core/geometry.js";
import { DEFAULT_ZOOM_LIMITS, ZOOM_STEP, fitBounds, flowToScreen, screenToFlow, zoomAt } from "../core/viewport.js";
import { layoutGraph } from "../core/layout.js";
import { canConnect, makeEdge, orient } from "../core/connect.js";
import { copySelection, prepareClip } from "../core/clipboard.js";
import { parseFlow, stringifyFlow } from "../core/serialize.js";
import { createFlowState, flowReducer } from "../core/state.js";
import { withSystemClipboard } from "../dom/clipboard.js";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
//#region src/react/use-flow.ts
const EMPTY_GRAPH = {
	nodes: [],
	edges: []
};
/** Fit view runs before nodes are measured on first paint; the canvas retries it once sizes arrive. */
function useFlow(options) {
	const [inner, setInner] = useState(() => {
		const created = createFlowState(options.graph ?? options.defaultGraph ?? options.initial ?? EMPTY_GRAPH, options.viewport ?? options.defaultViewport);
		return {
			...created,
			selection: options.selection ?? options.defaultSelection ?? created.selection
		};
	});
	const state = useMemo(() => ({
		...inner,
		graph: options.graph ?? inner.graph,
		selection: options.selection ?? inner.selection,
		viewport: options.viewport ?? inner.viewport
	}), [
		inner,
		options.graph,
		options.selection,
		options.viewport
	]);
	const stateRef = useRef(state);
	stateRef.current = state;
	const optionsRef = useRef(options);
	optionsRef.current = options;
	const dispatch = useCallback((action) => {
		const prev = stateRef.current;
		const next = flowReducer(prev, action);
		if (next === prev) return;
		stateRef.current = next;
		setInner(next);
		const o = optionsRef.current;
		if (next.graph !== prev.graph) o.onGraphChange?.(next.graph);
		if (next.selection !== prev.selection) o.onSelectionChange?.(next.selection);
		if (next.viewport !== prev.viewport) o.onViewportChange?.(next.viewport);
	}, []);
	const paneRef = useRef(null);
	const clipboardRef = useRef(null);
	clipboardRef.current = options.clipboard ?? clipboardRef.current ?? withSystemClipboard();
	/** Pastes since the last copy, so each paste lands a step further from the original. */
	const pastes = useRef(0);
	const limits = options.zoomLimits ?? DEFAULT_ZOOM_LIMITS;
	const edgeKind = options.edgeKind ?? "bezier";
	const validate = options.validate;
	const layoutEngine = options.layout ?? layoutGraph;
	const paneSize = useCallback(() => {
		const el = paneRef.current;
		return {
			width: el?.clientWidth ?? 0,
			height: el?.clientHeight ?? 0
		};
	}, []);
	const zoomBy = useCallback((factor) => {
		const { width, height } = paneSize();
		const v = stateRef.current.viewport;
		dispatch({
			type: "viewport",
			viewport: zoomAt(v, v.zoom * factor, {
				x: width / 2,
				y: height / 2
			}, limits)
		});
	}, [
		limits,
		paneSize,
		dispatch
	]);
	const fitView = useCallback((opts) => {
		const s = stateRef.current;
		const ids = opts?.nodes ? new Set(opts.nodes) : void 0;
		const bounds = boundsOf(s.graph.nodes.filter((n) => !ids || ids.has(n.id)).map((n) => nodeRect(n, s.sizes)));
		const { width, height } = paneSize();
		if (!bounds || width === 0) return;
		dispatch({
			type: "viewport",
			viewport: fitBounds(bounds, width, height, limits, opts?.padding)
		});
	}, [
		limits,
		paneSize,
		dispatch
	]);
	const check = useCallback((a, b) => {
		const g = stateRef.current.graph;
		const o = orient(a, b, g);
		if (!o) return a.node === b.node ? "same-node" : "direction";
		return canConnect(o.source, o.target, g, validate);
	}, [validate]);
	const connect = useCallback((a, b) => {
		const g = stateRef.current.graph;
		const o = orient(a, b, g);
		const reason = check(a, b);
		if (reason !== "ok" || !o) return reason;
		dispatch({
			type: "connect",
			edge: makeEdge(o.source, o.target, new Set(g.edges.map((e) => e.id)), edgeKind)
		});
		return "ok";
	}, [
		check,
		edgeKind,
		dispatch
	]);
	const copy = useCallback(() => {
		const s = stateRef.current;
		const graph = copySelection(s.graph, s.selection);
		if (graph.nodes.length === 0) return 0;
		clipboardRef.current?.write(graph);
		pastes.current = 0;
		return graph.nodes.length;
	}, []);
	const paste = useCallback(() => {
		const clip = clipboardRef.current?.read();
		if (!clip || clip.nodes.length === 0) return 0;
		pastes.current += 1;
		const prepared = prepareClip(clip, stateRef.current.graph, 32 * pastes.current);
		dispatch({
			type: "add",
			nodes: prepared.nodes,
			edges: prepared.edges,
			select: true
		});
		return prepared.nodes.length;
	}, [dispatch]);
	const deleteSelection = useCallback(() => {
		const s = stateRef.current;
		const count = s.selection.nodes.filter((id) => !s.graph.nodes.find((n) => n.id === id)?.locked).length + s.selection.edges.length;
		if (count > 0) dispatch({ type: "removeSelection" });
		return count;
	}, [dispatch]);
	return useMemo(() => ({
		state,
		zoomLimits: limits,
		edgeKind,
		canUndo: state.past.length > 0,
		canRedo: state.future.length > 0,
		dispatch,
		current: () => stateRef.current,
		paneSize,
		clientToFlow: (p) => {
			const r = paneRef.current?.getBoundingClientRect();
			return screenToFlow({
				x: p.x - (r?.left ?? 0),
				y: p.y - (r?.top ?? 0)
			}, stateRef.current.viewport);
		},
		flowToClient: (p) => {
			const r = paneRef.current?.getBoundingClientRect();
			const at = flowToScreen(p, stateRef.current.viewport);
			return {
				x: at.x + (r?.left ?? 0),
				y: at.y + (r?.top ?? 0)
			};
		},
		attachPane: (el) => {
			paneRef.current = el;
		},
		setViewport: (viewport) => dispatch({
			type: "viewport",
			viewport
		}),
		zoomBy,
		zoomTo: (zoom) => zoomBy(zoom / stateRef.current.viewport.zoom),
		fitView,
		undo: () => dispatch({ type: "undo" }),
		redo: () => dispatch({ type: "redo" }),
		check,
		connect,
		addNode: (node, select = true) => dispatch({
			type: "add",
			nodes: [node],
			select
		}),
		updateNodeData: (id, update, history = true) => dispatch({
			type: "updateNode",
			id,
			update: (n) => ({
				...n,
				data: update(n.data)
			}),
			history
		}),
		deleteSelection,
		copy,
		cut: () => {
			const n = copy();
			if (n > 0) deleteSelection();
			return n;
		},
		paste,
		duplicate: () => {
			return copy() > 0 ? paste() : 0;
		},
		layout: (layoutOptions) => {
			const s = stateRef.current;
			dispatch({
				type: "setGraph",
				graph: layoutEngine(s.graph, s.sizes, layoutOptions)
			});
			requestAnimationFrame(() => fitView());
		},
		toJSON: () => stringifyFlow(stateRef.current.graph, stateRef.current.viewport),
		load: (text, parseData) => {
			const result = parseFlow(text, parseData);
			if (!result.ok) return result;
			dispatch({
				type: "setGraph",
				graph: result.doc.graph,
				...result.doc.viewport ? { viewport: result.doc.viewport } : {}
			});
			return { ok: true };
		}
	}), [
		state,
		dispatch,
		limits,
		edgeKind,
		layoutEngine,
		paneSize,
		zoomBy,
		fitView,
		check,
		connect,
		deleteSelection,
		copy,
		paste
	]);
}
/** Lets overlays (minimap, controls, panels) inside a `FlowCanvas` reach its controller. */
const FlowContext = /* @__PURE__ */ createContext(null);
/** The view API of the enclosing `FlowCanvas`, for overlays such as the minimap, controls and panels; throws outside a canvas. */
function useFlowView() {
	const api = useContext(FlowContext);
	if (!api) throw new Error("useFlowView: render this inside <FlowCanvas>.");
	return api;
}
/** Default step for the zoom buttons and keys, re-exported for hosts that build their own. */
const FLOW_ZOOM_STEP = ZOOM_STEP;
//#endregion
export { FLOW_ZOOM_STEP, FlowContext, useFlow, useFlowView };
