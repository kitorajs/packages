"use client";
import { edgePath, nodeRect, portPoint, portSide, rectFromPoints, rectsIntersect } from "../core/geometry.js";
import { ZOOM_STEP, centerOn, screenToFlow, visibleRect, zoomAt } from "../core/viewport.js";
import { alignGuides, snapToGrid } from "../core/snap.js";
import { nearestNode } from "../core/navigate.js";
import { findPort } from "../core/connect.js";
import { FLOW_COMMANDS, FLOW_KEY_BINDINGS } from "../core/keys.js";
import { DEFAULT_FLOW_MESSAGES } from "../core/messages.js";
import { FLOW_ATTR } from "../dom/attrs.js";
import { flowHit, nodeIdAt } from "../dom/hit.js";
import { localPoint } from "../dom/input.js";
import { wheelIntent } from "../dom/wheel.js";
import { createSizeObserver } from "../dom/measure.js";
import { MOUSE_ACTIVATION_DISTANCE_PX, TOUCH_ACTIVATION_TOLERANCE_PX, checkActivation, pointerKindOf } from "@kitora/dnd";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { OWNS_ATTR, elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/canvas-engine.ts
/** What dragging on empty canvas does: pan the view, or draw a selection marquee. */
const DRAG_MODES = ["pan", "select"];
/**
* Click-vs-drag per pointer kind, on the dnd kit's activation rule and numbers,
* so a node feels like a sortable row. Touch uses a distance (not the dnd kit's
* long-press) because the pane is `touch-action: none`: a finger never scrolls
* the page here, so there is nothing to tell a drag apart from.
*/
const FLOW_ACTIVATION = {
	mouse: {
		kind: "distance",
		distance: MOUSE_ACTIVATION_DISTANCE_PX
	},
	pen: {
		kind: "distance",
		distance: MOUSE_ACTIVATION_DISTANCE_PX
	},
	touch: {
		kind: "distance",
		distance: TOUCH_ACTIVATION_TOLERANCE_PX
	}
};
/** Category the canvas commands show under in a keymap editor or cheatsheet. */
const FLOW_KEY_CATEGORY = "Flow";
/** Command ids are `flow.<command>`; one scope per canvas keeps two canvases apart. */
const COMMAND_PREFIX = "flow.";
let nextScope = 0;
/** How close, in screen pixels, a dragged connection snaps to a port. */
const CONNECT_RADIUS = 24;
/** How close, in screen pixels, a dragged node's edge snaps to a neighbour's. */
const GUIDE_THRESHOLD = 6;
/** Default nudge step when there is no grid, and the Shift multiplier. */
const NUDGE_STEP = 8;
const NUDGE_SHIFT_FACTOR = 5;
/** The canvas engine with no markup: pointer gestures (pan, drag, marquee, connect, pinch), wheel zoom, key bindings, node measuring and live announcements. The `Flow.*` parts draw from it. */
function useFlowCanvas(options) {
	const { flow, readOnly = false } = options;
	const { state } = flow;
	const { graph, selection, sizes } = state;
	const paneEl = useRef(null);
	const gestureRef = useRef(null);
	const touches = useRef(/* @__PURE__ */ new Map());
	const nodeEls = useRef(/* @__PURE__ */ new Map());
	const [preview, setPreview] = useState({});
	const [focusedId, setFocusedId] = useState(null);
	const [announcement, setAnnouncement] = useState("");
	const idPrefix = useId().replace(/:/g, "");
	const flowRef = useRef(flow);
	flowRef.current = flow;
	const optionsRef = useRef(options);
	optionsRef.current = options;
	const messages = useMemo(() => ({
		...DEFAULT_FLOW_MESSAGES,
		...options.messages
	}), [options.messages]);
	const selectedNodes = useMemo(() => new Set(selection.nodes), [selection.nodes]);
	const selectedEdges = useMemo(() => new Set(selection.edges), [selection.edges]);
	const nodeById = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph.nodes]);
	const mounted = useRef(false);
	const pending = useRef({});
	const observer = useMemo(() => createSizeObserver(() => flowRef.current.current().sizes, (next) => {
		if (mounted.current) flowRef.current.dispatch({
			type: "measure",
			sizes: next
		});
		else pending.current = {
			...pending.current,
			...next
		};
	}), []);
	useEffect(() => {
		mounted.current = true;
		if (Object.keys(pending.current).length > 0) flowRef.current.dispatch({
			type: "measure",
			sizes: pending.current
		});
		pending.current = {};
		return () => {
			mounted.current = false;
			observer?.disconnect();
		};
	}, [observer]);
	const [nodeRefs] = useState(() => /* @__PURE__ */ new Map());
	const nodeRef = useCallback((id) => {
		const cached = nodeRefs.get(id);
		if (cached) return cached;
		const ref = (el) => {
			const prev = nodeEls.current.get(id);
			if (prev && prev !== el) observer?.unobserve(prev);
			if (el) {
				if (prev !== el) observer?.observe(el);
				nodeEls.current.set(id, el);
			} else nodeEls.current.delete(id);
		};
		nodeRefs.set(id, ref);
		return ref;
	}, [observer, nodeRefs]);
	useEffect(() => {
		for (const id of nodeRefs.keys()) if (!nodeById.has(id)) nodeRefs.delete(id);
	}, [nodeById, nodeRefs]);
	const fitted = useRef(false);
	const paneRef = useCallback((el) => {
		paneEl.current = el;
		flow.attachPane(el);
	}, [flow]);
	const touched = useRef(false);
	useEffect(() => {
		if (!options.fitViewOnMount || fitted.current) return;
		if (graph.nodes.length > 0 && !graph.nodes.every((n) => sizes[n.id] || n.width && n.height)) return;
		if (flowRef.current.paneSize().width === 0) return;
		fitted.current = true;
		flowRef.current.fitView();
	}, [
		options.fitViewOnMount,
		graph.nodes,
		sizes
	]);
	useEffect(() => {
		const el = paneEl.current;
		if (!el || !options.fitViewOnMount || typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(() => {
			if (fitted.current && !touched.current) flowRef.current.fitView();
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, [options.fitViewOnMount]);
	const press = (e) => ({
		id: e.pointerId,
		activation: FLOW_ACTIVATION[pointerKindOf(e.pointerType)],
		at: performance.now()
	});
	/** The dnd kit's verdict on whether a press has become a drag. */
	const activated = (g, start, now) => checkActivation(g.activation, start, now, performance.now() - g.at) === "activate";
	const local = (e) => localPoint(paneEl.current, e);
	const toFlow = (screen) => screenToFlow(screen, flowRef.current.current().viewport);
	const nearestPort = (p, from, fromKind) => {
		const s = flowRef.current.current();
		const radius = CONNECT_RADIUS / s.viewport.zoom;
		let best;
		for (const n of s.graph.nodes) for (const port of n.ports ?? []) {
			if (port.kind === fromKind) continue;
			const pt = portPoint(n, port, s.sizes);
			const d = Math.hypot(pt.x - p.x, pt.y - p.y);
			if (d <= radius && (!best || d < best.d)) best = {
				ref: {
					node: n.id,
					port: port.id
				},
				d
			};
		}
		return best ? {
			ref: best.ref,
			reason: flowRef.current.check(from, best.ref)
		} : void 0;
	};
	useEffect(() => {
		const el = paneEl.current;
		if (!el) return;
		const onWheel = (e) => {
			if (flowHit(e.target).type === "ui") return;
			e.preventDefault();
			touched.current = true;
			const f = flowRef.current;
			const v = f.current().viewport;
			const intent = wheelIntent(e, localPoint(el, e), optionsRef.current.wheel);
			if (intent.type === "zoom") f.setViewport(zoomAt(v, v.zoom * intent.factor, intent.at, f.zoomLimits));
			else f.setViewport({
				...v,
				x: v.x - intent.dx,
				y: v.y - intent.dy
			});
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, []);
	const onPointerDown = (e) => {
		touched.current = true;
		const hit = flowHit(e.target);
		if (hit.type === "ui") return;
		const f = flowRef.current;
		const s = f.current();
		const screen = local(e);
		if (e.pointerType === "touch") {
			touches.current.set(e.pointerId, screen);
			if (touches.current.size === 2) {
				const [a, b] = [...touches.current.values()];
				if (a && b) {
					gestureRef.current = {
						kind: "pinch",
						startDist: Math.hypot(a.x - b.x, a.y - b.y),
						startMid: {
							x: (a.x + b.x) / 2,
							y: (a.y + b.y) / 2
						},
						origin: s.viewport
					};
					setPreview({});
				}
				return;
			}
		}
		if (e.button !== 0 && e.button !== 1) return;
		const capture = () => e.currentTarget.setPointerCapture(e.pointerId);
		if (e.button === 1) {
			e.preventDefault();
			gestureRef.current = {
				kind: "pan",
				...press(e),
				start: screen,
				origin: s.viewport
			};
			capture();
			return;
		}
		const additive = e.shiftKey || e.metaKey || e.ctrlKey;
		if (hit.type === "port") {
			if (readOnly) return;
			const node = nodeById.get(hit.node);
			const port = findPort(node, hit.port);
			if (!node || !port || node.locked) return;
			e.preventDefault();
			e.stopPropagation();
			const from = {
				node: hit.node,
				port: hit.port
			};
			gestureRef.current = {
				kind: "connect",
				id: e.pointerId,
				from,
				fromKind: port.kind,
				fromSide: portSide(port)
			};
			setPreview({ connect: {
				from,
				fromKind: port.kind,
				fromSide: portSide(port),
				to: portPoint(node, port, s.sizes)
			} });
			capture();
			return;
		}
		if (hit.type === "node") {
			if (hit.onControl) return;
			const id = hit.node;
			e.preventDefault();
			hit.element.focus({ preventScroll: true });
			setFocusedId(id);
			const wasSelected = s.selection.nodes.includes(id);
			let ids;
			if (additive) {
				f.dispatch({
					type: "select",
					nodes: [id],
					mode: "toggle"
				});
				if (wasSelected) return;
				ids = [...s.selection.nodes, id];
			} else if (!wasSelected) {
				f.dispatch({
					type: "select",
					nodes: [id],
					edges: [],
					mode: "replace"
				});
				ids = [id];
			} else ids = s.selection.nodes;
			if (readOnly) return;
			const origins = /* @__PURE__ */ new Map();
			for (const nid of ids) {
				const n = nodeById.get(nid);
				if (n && !n.locked) origins.set(nid, n.position);
			}
			gestureRef.current = {
				kind: "drag",
				...press(e),
				start: screen,
				primary: id,
				origins,
				moved: false,
				clickSelect: wasSelected && !additive
			};
			capture();
			return;
		}
		if (hit.type === "edge") {
			f.dispatch({
				type: "select",
				edges: [hit.edge],
				...additive ? {} : { nodes: [] },
				mode: additive ? "toggle" : "replace"
			});
			paneEl.current?.focus({ preventScroll: true });
			return;
		}
		paneEl.current?.focus({ preventScroll: true });
		const marquee = (options.dragMode ?? "pan") === "select" ? !e.shiftKey : e.shiftKey;
		gestureRef.current = marquee ? {
			kind: "marquee",
			...press(e),
			start: toFlow(screen),
			startScreen: screen,
			base: additive ? s.selection.nodes : [],
			moved: false
		} : {
			kind: "pan",
			...press(e),
			start: screen,
			origin: s.viewport
		};
		capture();
	};
	const onPointerMove = (e) => {
		const g = gestureRef.current;
		const screen = local(e);
		if (e.pointerType === "touch" && touches.current.has(e.pointerId)) touches.current.set(e.pointerId, screen);
		if (!g) return;
		const f = flowRef.current;
		const s = f.current();
		if (g.kind === "pinch") {
			const [a, b] = [...touches.current.values()];
			if (!a || !b) return;
			const dist = Math.hypot(a.x - b.x, a.y - b.y);
			const mid = {
				x: (a.x + b.x) / 2,
				y: (a.y + b.y) / 2
			};
			const zoomed = zoomAt(g.origin, g.origin.zoom * (dist / Math.max(1, g.startDist)), g.startMid, f.zoomLimits);
			f.setViewport({
				...zoomed,
				x: zoomed.x + mid.x - g.startMid.x,
				y: zoomed.y + mid.y - g.startMid.y
			});
			return;
		}
		if (e.pointerId !== g.id) return;
		if (g.kind === "pan") {
			f.setViewport({
				...g.origin,
				x: g.origin.x + screen.x - g.start.x,
				y: g.origin.y + screen.y - g.start.y
			});
			return;
		}
		if (g.kind === "drag") {
			if (!g.moved && !activated(g, g.start, screen)) return;
			if (g.origins.size === 0) return;
			if (!g.moved) {
				g.moved = true;
				f.dispatch({ type: "checkpoint" });
			}
			const zoom = s.viewport.zoom;
			const delta = {
				x: (screen.x - g.start.x) / zoom,
				y: (screen.y - g.start.y) / zoom
			};
			const primary = nodeById.get(g.primary);
			const origin = g.origins.get(g.primary);
			const snapGrid = options.snapGrid ?? 0;
			let adjust = {
				x: 0,
				y: 0
			};
			let lines = [];
			if (primary && origin) {
				const raw = {
					x: origin.x + delta.x,
					y: origin.y + delta.y
				};
				if (snapGrid > 0) {
					const snapped = snapToGrid(raw, snapGrid);
					adjust = {
						x: snapped.x - raw.x,
						y: snapped.y - raw.y
					};
				} else if (options.guides ?? true) {
					const r = nodeRect(primary, s.sizes);
					const others = s.graph.nodes.filter((n) => !g.origins.has(n.id)).map((n) => nodeRect(n, s.sizes));
					const result = alignGuides({
						...r,
						x: raw.x,
						y: raw.y
					}, others, GUIDE_THRESHOLD / zoom);
					adjust = {
						x: result.dx,
						y: result.dy
					};
					lines = result.guides;
				}
			}
			const positions = {};
			for (const [id, o] of g.origins) positions[id] = {
				x: o.x + delta.x + adjust.x,
				y: o.y + delta.y + adjust.y
			};
			f.dispatch({
				type: "move",
				positions
			});
			setPreview(lines.length > 0 ? { guides: lines } : {});
			return;
		}
		if (g.kind === "marquee") {
			if (!g.moved && !activated(g, g.startScreen, screen)) return;
			g.moved = true;
			const rect = rectFromPoints(g.start, toFlow(screen));
			const hits = s.graph.nodes.filter((n) => rectsIntersect(rect, nodeRect(n, s.sizes))).map((n) => n.id);
			const nodes = [.../* @__PURE__ */ new Set([...g.base, ...hits])];
			const inside = new Set(nodes);
			f.dispatch({
				type: "select",
				nodes,
				edges: s.graph.edges.filter((ed) => inside.has(ed.source) && inside.has(ed.target)).map((ed) => ed.id),
				mode: "replace"
			});
			setPreview({ marquee: rect });
			return;
		}
		const p = toFlow(screen);
		const hit = nearestPort(p, g.from, g.fromKind);
		setPreview({ connect: {
			from: g.from,
			fromKind: g.fromKind,
			fromSide: g.fromSide,
			to: p,
			...hit ? {
				target: hit.ref,
				reason: hit.reason
			} : {}
		} });
	};
	const onPointerUp = (e) => {
		touches.current.delete(e.pointerId);
		const g = gestureRef.current;
		if (!g) return;
		if (g.kind === "pinch") {
			if (touches.current.size < 2) gestureRef.current = null;
			return;
		}
		if (e.pointerId !== g.id) return;
		gestureRef.current = null;
		const f = flowRef.current;
		if (g.kind === "pan") {
			if (!activated(g, g.start, local(e)) && e.button === 0) f.dispatch({ type: "clearSelection" });
		} else if (g.kind === "drag") {
			if (!g.moved && g.clickSelect) f.dispatch({
				type: "select",
				nodes: [g.primary],
				edges: [],
				mode: "replace"
			});
			if (g.moved) setAnnouncement(messages.moved(g.origins.size));
		} else if (g.kind === "marquee") {
			if (!g.moved) f.dispatch({ type: "clearSelection" });
		} else {
			const p = toFlow(local(e));
			const hit = nearestPort(p, g.from, g.fromKind);
			if (hit) {
				const reason = f.connect(g.from, hit.ref);
				optionsRef.current.onConnectAttempt?.(reason, g.from, hit.ref);
				setAnnouncement(reason === "ok" ? messages.connected(g.from.node, hit.ref.node) : messages.refused[reason]);
			} else optionsRef.current.onConnectToEmpty?.(g.from, g.fromKind, p);
		}
		setPreview({});
	};
	const onPointerCancel = (e) => {
		touches.current.delete(e.pointerId);
		gestureRef.current = null;
		setPreview({});
	};
	const focusNode = (id) => {
		setFocusedId(id);
		nodeEls.current.get(id)?.focus({ preventScroll: true });
		const f = flowRef.current;
		const s = f.current();
		const node = s.graph.nodes.find((n) => n.id === id);
		const { width, height } = f.paneSize();
		if (!node || width === 0) return;
		const r = nodeRect(node, s.sizes);
		const view = visibleRect(s.viewport, width, height);
		if (!(r.x >= view.x && r.y >= view.y && r.x + r.width <= view.x + view.width && r.y + r.height <= view.y + view.height)) f.setViewport(centerOn(s.viewport, {
			x: r.x + r.width / 2,
			y: r.y + r.height / 2
		}, width, height));
	};
	/** Runs a counted command and announces it when it touched anything. */
	const counted = (n, say) => {
		if (n > 0) setAnnouncement(say(n));
		return n > 0;
	};
	const run = (command, shift) => {
		const f = flowRef.current;
		const s = f.current();
		const navigate = (dir) => {
			const from = focusedId && s.graph.nodes.some((n) => n.id === focusedId) ? focusedId : null;
			const next = from ? nearestNode(from, dir, s.graph.nodes, s.sizes) : s.graph.nodes.toSorted((a, b) => a.position.y - b.position.y || a.position.x - b.position.x)[0]?.id;
			if (next) focusNode(next);
			return true;
		};
		const nudge = (dx, dy) => {
			if (readOnly || s.selection.nodes.length === 0) return false;
			const grid = options.snapGrid ?? 0;
			const step = (grid > 0 ? grid : NUDGE_STEP) * (shift ? NUDGE_SHIFT_FACTOR : 1);
			f.dispatch({
				type: "nudge",
				ids: s.selection.nodes,
				delta: {
					x: dx * step,
					y: dy * step
				}
			});
			return true;
		};
		switch (command) {
			case "focusLeft": return navigate("left");
			case "focusRight": return navigate("right");
			case "focusUp": return navigate("up");
			case "focusDown": return navigate("down");
			case "nudgeLeft": return nudge(-1, 0);
			case "nudgeRight": return nudge(1, 0);
			case "nudgeUp": return nudge(0, -1);
			case "nudgeDown": return nudge(0, 1);
			case "toggleSelect":
				if (!focusedId) return false;
				f.dispatch({
					type: "select",
					nodes: [focusedId],
					...shift ? {} : { edges: [] },
					mode: shift ? "toggle" : "replace"
				});
				setAnnouncement(messages.selected(focusedId));
				return true;
			case "delete": return !readOnly && counted(f.deleteSelection(), messages.deleted);
			case "undo":
				if (readOnly) return false;
				f.undo();
				setAnnouncement(messages.undone);
				return true;
			case "redo":
				if (readOnly) return false;
				f.redo();
				setAnnouncement(messages.redone);
				return true;
			case "copy": return counted(f.copy(), messages.copied);
			case "cut": return !readOnly && counted(f.cut(), messages.cut);
			case "paste": return !readOnly && counted(f.paste(), messages.pasted);
			case "duplicate": return !readOnly && counted(f.duplicate(), messages.duplicated);
			case "selectAll":
				f.dispatch({ type: "selectAll" });
				return true;
			case "clearSelection":
				f.dispatch({ type: "clearSelection" });
				return true;
			case "zoomIn":
				f.zoomBy(ZOOM_STEP);
				return true;
			case "zoomOut":
				f.zoomBy(1 / ZOOM_STEP);
				return true;
			case "fitView":
				f.fitView();
				return true;
			case "resetZoom":
				f.zoomTo(1);
				return true;
		}
	};
	const keyboard = useKeyboardOrLocal();
	const [scope] = useState(() => `flow-canvas-${++nextScope}`);
	const runRef = useRef(run);
	runRef.current = run;
	const bindings = options.keyBindings ?? FLOW_KEY_BINDINGS;
	const bindingKey = bindings.map((b) => `${b.key}=${b.command}${b.shift ? "+" : ""}`).join(" ");
	const bindingsRef = useRef(bindings);
	bindingsRef.current = bindings;
	useEffect(() => {
		const pane = paneEl.current;
		if (!pane) return void 0;
		const when = scopeWhen(scope);
		const manifest = {};
		for (const command of FLOW_COMMANDS) manifest[`${COMMAND_PREFIX}${command}`] = {
			title: command,
			category: FLOW_KEY_CATEGORY,
			run: (args) => {
				touched.current = true;
				runRef.current(command, args?.shift === true);
			}
		};
		const rules = bindingsRef.current.map((b) => ({
			key: b.key,
			command: `${COMMAND_PREFIX}${b.command}`,
			when,
			repeat: "allow",
			...b.shift ? { args: { shift: true } } : {}
		}));
		const unscope = elementScope(pane, scope);
		const unregister = keyboard.register(manifest, "flow");
		const keys = keyboard.keymap.add("default", rules, { source: "flow" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
		};
	}, [
		keyboard,
		scope,
		bindingKey
	]);
	const connecting = preview.connect;
	const portState = (node, port) => {
		const source = connecting?.from.node === node.id && connecting.from.port === port.id;
		return {
			source,
			target: connecting?.target?.node === node.id && connecting.target.port === port.id,
			candidate: connecting && !source && port.kind !== connecting.fromKind ? flow.check(connecting.from, {
				node: node.id,
				port: port.id
			}) === "ok" : void 0
		};
	};
	const edgeGeometry = (edge) => {
		const sn = nodeById.get(edge.source);
		const tn = nodeById.get(edge.target);
		const sp = findPort(sn, edge.sourcePort);
		const tp = findPort(tn, edge.targetPort);
		if (!sn || !tn || !sp || !tp) return void 0;
		const source = portPoint(sn, sp, sizes);
		const target = portPoint(tn, tp, sizes);
		return {
			path: edgePath(edge.kind ?? flow.edgeKind, source, portSide(sp), target, portSide(tp)),
			source,
			target
		};
	};
	const connection = () => {
		if (!connecting) return void 0;
		const fromNode = nodeById.get(connecting.from.node);
		const fromPort = findPort(fromNode, connecting.from.port);
		if (!fromNode || !fromPort) return void 0;
		const a = portPoint(fromNode, fromPort, sizes);
		const ok = connecting.reason === "ok";
		const targetNode = connecting.target ? nodeById.get(connecting.target.node) : void 0;
		const targetPort = connecting.target ? findPort(targetNode, connecting.target.port) : void 0;
		const b = targetNode && targetPort && ok ? portPoint(targetNode, targetPort, sizes) : connecting.to;
		const bSide = targetPort && ok ? portSide(targetPort) : OPPOSITE[connecting.fromSide];
		return {
			d: connecting.fromKind === "out" ? edgePath(flow.edgeKind, a, connecting.fromSide, b, bSide).d : edgePath(flow.edgeKind, b, bSide, a, connecting.fromSide).d,
			invalid: connecting.reason !== void 0 && !ok
		};
	};
	return {
		flow,
		readOnly,
		preview,
		focusedId,
		announcement,
		idPrefix,
		nodeById,
		selectedNodes,
		selectedEdges,
		paneProps: {
			ref: paneRef,
			role: "application",
			"aria-roledescription": "flow editor",
			"aria-label": options.label ?? "Flow editor",
			tabIndex: 0,
			"data-flow-pane": "",
			"data-dragging": gestureRef.current?.kind === "drag" || void 0,
			"data-connecting": connecting ? true : void 0,
			"data-read-only": readOnly || void 0,
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel,
			onDoubleClick: (e) => {
				const id = nodeIdAt(e.target);
				const node = id === void 0 ? void 0 : nodeById.get(id);
				if (node) optionsRef.current.onNodeDoubleClick?.(node);
			}
		},
		nodeRef,
		focusNode: setFocusedId,
		portState,
		edgeGeometry,
		connection
	};
}
const OPPOSITE = {
	left: "right",
	right: "left",
	top: "bottom",
	bottom: "top"
};
/**
* Props for overlay chrome placed on the pane (panels, toolbars, minimaps, menus): the pointer
* engine and wheel leave it alone (`data-flow-ui`), and the keyboard kit leaves its keys to its
* own controls (`data-kb-owns="*"`), so a toolbar button still clicks on Space.
*/
const FLOW_UI_PROPS = {
	[FLOW_ATTR.ui]: "",
	[OWNS_ATTR]: "*"
};
/** The engine of the enclosing `Flow.Root`, for the parts. Write it with `provideEngine`, read it with `useFlowCanvasEngine`. */
const FlowCanvasContext = /* @__PURE__ */ createContext(null);
/** The context value for an engine of any node data type. */
function provideEngine(engine) {
	return engine;
}
/**
* The enclosing canvas engine. `D` is the node data type of the `flow` given to
* `Flow.Root`; a part names it to get typed nodes in its render props.
*/
function useFlowCanvasEngine() {
	const engine = useContext(FlowCanvasContext);
	if (!engine) throw new Error("Flow parts must be rendered inside <Flow.Root>.");
	return engine;
}
//#endregion
export { DRAG_MODES, FLOW_ACTIVATION, FLOW_KEY_CATEGORY, FLOW_UI_PROPS, FlowCanvasContext, provideEngine, useFlowCanvas, useFlowCanvasEngine };
