"use client";
import { boxFromPoints, corners } from "../core/geometry.js";
import { isPathShape, shapeBounds, worldPoints } from "../core/shapes.js";
import { shapesInOrder } from "../core/doc.js";
import { panBy, worldToScreen } from "../core/camera.js";
import { HANDLE_CURSOR, RESIZE_HANDLES, handlePoint } from "../core/transform.js";
import { LINE_HEIGHT } from "../core/text.js";
import { describeShape } from "../core/render.js";
import { rotateKnob, selectionFrame } from "../core/board.js";
import { localPoint, readWheel, toBoardPointer } from "../dom/pointer.js";
import { useBoardState, useWhiteboard } from "./context.js";
import { useEffect, useMemo, useRef } from "react";
import { detectPlatform } from "@kitora/keyboard";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/canvas.tsx
/** SVG attribute names as React props: `stroke-width` → `strokeWidth`. */
function reactSvgAttrs(attrs) {
	const out = {};
	for (const [k, v] of Object.entries(attrs)) out[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
	return out;
}
/** One SVG description as React elements. */
function SvgNodeView({ node }) {
	const attrs = reactSvgAttrs(node.attrs);
	if (node.tag === "g") return /* @__PURE__ */ jsx("g", {
		...attrs,
		children: node.children.map((c, i) => /* @__PURE__ */ jsx(SvgNodeView, { node: c }, `${c.tag}-${i}`))
	});
	if (node.tag === "text") return /* @__PURE__ */ jsx("text", {
		...attrs,
		children: node.lines.map((l, i) => /* @__PURE__ */ jsx("tspan", {
			x: l.x,
			y: l.y,
			children: l.text
		}, `${i}-${l.text}`))
	});
	const Tag = node.tag;
	return /* @__PURE__ */ jsx(Tag, { ...attrs });
}
/** The default look of a shape: its core description, text hidden while the editor covers it. */
function DefaultShape({ shape, editing, measurer }) {
	const node = useMemo(() => describeShape(editing ? {
		...shape,
		text: ""
	} : shape, measurer), [
		shape,
		editing,
		measurer
	]);
	return /* @__PURE__ */ jsx(SvgNodeView, { node });
}
function cursorFor(state, hover, panKey) {
	if (state.interaction.type === "pan") return "grabbing";
	if (panKey || state.tool === "hand") return "grab";
	if (state.tool === "text") return "text";
	if (state.tool !== "select") return "crosshair";
	if (state.interaction.type === "move") return "move";
	if (hover.type === "handle") return HANDLE_CURSOR[hover.handle];
	if (hover.type === "rotate") return "alias";
	if (hover.type === "endpoint") return "pointer";
	if (hover.type === "shape") return "move";
	return "default";
}
const worldTransform = (c) => `translate(${c.x} ${c.y}) scale(${c.zoom})`;
/**
* The SVG surface. Children render in world coordinates (the camera transform is applied for them).
* Pointer capture keeps a drag alive outside the element; touch-action is off so pens and fingers draw.
*/
function WhiteboardCanvas({ children, className, style, ...rest }) {
	const { store, panKey, readOnly } = useWhiteboard();
	const camera = useBoardState((s) => s.camera);
	const tool = useBoardState((s) => s.tool);
	const interaction = useBoardState((s) => s.interaction);
	const hover = useBoardState((s) => s.hover);
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const onWheel = (e) => {
			e.preventDefault();
			const w = readWheel(e);
			if (w.kind === "zoom") store.zoomBy(w.factor, localPoint(e, el));
			else store.setCamera(panBy(store.getState().camera, w.dx, w.dy));
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, [store]);
	const mac = useMemo(() => detectPlatform() === "mac", []);
	const pointer = (e) => toBoardPointer(e.nativeEvent, e.currentTarget, store.getState().camera, panKey || readOnly, mac);
	const cursor = cursorFor(store.getState(), hover, panKey || readOnly);
	return /* @__PURE__ */ jsx("svg", {
		ref,
		"data-whiteboard-canvas": "",
		"data-tool": tool,
		"data-interaction": interaction.type,
		className,
		style: {
			touchAction: "none",
			cursor,
			display: "block",
			width: "100%",
			height: "100%",
			userSelect: "none",
			...style
		},
		onPointerDown: (e) => {
			e.currentTarget.closest("[data-whiteboard]")?.focus({ preventScroll: true });
			e.currentTarget.setPointerCapture(e.pointerId);
			store.pointerDown(pointer(e));
		},
		onPointerMove: (e) => store.pointerMove(pointer(e)),
		onPointerUp: (e) => {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
			store.pointerUp(pointer(e));
		},
		onPointerCancel: () => store.cancel(),
		onDoubleClick: (e) => {
			if (!readOnly) store.doubleClick(toBoardPointer(e.nativeEvent, e.currentTarget, store.getState().camera, false, mac).world);
		},
		onContextMenu: (e) => e.preventDefault(),
		...rest,
		children: /* @__PURE__ */ jsx("g", {
			"data-world": "",
			transform: worldTransform(camera),
			children
		})
	});
}
/**
* Every shape in paint order, through the host's renderers where given. Each shape's `<g>` carries
* `data-shape-id`, `data-kind`, and `data-selected` / `data-locked` / `data-editing` / `data-group`
* for styling and tests.
*/
function WhiteboardShapes({ className }) {
	const { measurer, renderers } = useWhiteboard();
	const doc = useBoardState((s) => s.history.present);
	const editingId = useBoardState((s) => s.editingId);
	const selection = useBoardState((s) => s.selection);
	return /* @__PURE__ */ jsx("g", {
		"data-whiteboard-shapes": "",
		className,
		children: shapesInOrder(doc).map((shape) => {
			const Renderer = renderers[shape.kind] ?? DefaultShape;
			return /* @__PURE__ */ jsx("g", {
				"data-shape-id": shape.id,
				"data-kind": shape.kind,
				"data-selected": selection.has(shape.id) ? "" : void 0,
				"data-locked": shape.locked ? "" : void 0,
				"data-editing": shape.id === editingId ? "" : void 0,
				"data-group": shape.groupId,
				children: /* @__PURE__ */ jsx(Renderer, {
					shape,
					editing: shape.id === editingId,
					measurer
				})
			}, shape.id);
		})
	});
}
/**
* The selection chrome: an outline per selected shape, one frame with eight resize handles and a
* rotate knob (or two endpoint knobs for a lone line or arrow), and a hover outline. Sizes stay
* constant on screen at every zoom.
*/
function WhiteboardSelection({ color = "var(--wb-accent, #3b82f6)", className }) {
	const doc = useBoardState((s) => s.history.present);
	const selection = useBoardState((s) => s.selection);
	const hover = useBoardState((s) => s.hover);
	const zoom = useBoardState((s) => s.camera.zoom);
	const interaction = useBoardState((s) => s.interaction.type);
	const tool = useBoardState((s) => s.tool);
	const editingId = useBoardState((s) => s.editingId);
	const shapes = useMemo(() => shapesInOrder(doc).filter((s) => selection.has(s.id)), [doc, selection]);
	const px = 1 / zoom;
	const hoverShape = hover.type === "shape" && !selection.has(hover.id) ? doc.shapes[hover.id] : void 0;
	const busy = interaction === "create" || interaction === "draw";
	const unlocked = shapes.filter((s) => !s.locked);
	const lone = unlocked.length === 1 ? unlocked[0] : void 0;
	const frame = selectionFrame(unlocked);
	const handle = 8 * px;
	const showHandles = tool === "select" && !busy && interaction !== "move" && editingId === null;
	return /* @__PURE__ */ jsxs("g", {
		"data-whiteboard-selection": "",
		className,
		pointerEvents: "none",
		fill: "none",
		stroke: color,
		children: [
			hoverShape && interaction === "idle" ? /* @__PURE__ */ jsx(Outline, {
				shape: hoverShape,
				px
			}) : null,
			shapes.length > 1 || lone && isPathShape(lone) && lone.kind !== "draw" ? shapes.map((s) => /* @__PURE__ */ jsx(Outline, {
				shape: s,
				px,
				dashed: shapes.length > 1
			}, s.id)) : null,
			frame && !busy && !(lone && isPathShape(lone) && lone.kind !== "draw") ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("polygon", {
				points: corners(frame.box, frame.rotation).map((p) => `${p.x},${p.y}`).join(" "),
				strokeWidth: 1.25 * px
			}), showHandles ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx("line", {
					x1: handlePoint(frame.box, frame.rotation, "n").x,
					y1: handlePoint(frame.box, frame.rotation, "n").y,
					x2: rotateKnob(frame, zoom).x,
					y2: rotateKnob(frame, zoom).y,
					strokeWidth: px
				}),
				/* @__PURE__ */ jsx("circle", {
					"data-handle": "rotate",
					cx: rotateKnob(frame, zoom).x,
					cy: rotateKnob(frame, zoom).y,
					r: handle / 2 + px,
					fill: "white",
					strokeWidth: 1.25 * px
				}),
				RESIZE_HANDLES.map((h) => {
					const p = handlePoint(frame.box, frame.rotation, h);
					return /* @__PURE__ */ jsx("rect", {
						"data-handle": h,
						x: p.x - handle / 2,
						y: p.y - handle / 2,
						width: handle,
						height: handle,
						rx: 1.5 * px,
						fill: "white",
						strokeWidth: 1.25 * px,
						transform: `rotate(${frame.rotation * 180 / Math.PI} ${p.x} ${p.y})`
					}, h);
				})
			] }) : null] }) : null,
			lone && isPathShape(lone) && lone.kind !== "draw" && showHandles ? worldPoints(lone).map((p, i) => /* @__PURE__ */ jsx("circle", {
				"data-handle": i === 0 ? "start" : "end",
				cx: p.x,
				cy: p.y,
				r: handle / 2 + px,
				fill: "white",
				strokeWidth: 1.25 * px
			}, `${i}-${p.x}`)) : null
		]
	});
}
function Outline({ shape, px, dashed = false }) {
	if (isPathShape(shape)) {
		const pts = worldPoints(shape);
		return /* @__PURE__ */ jsx("polyline", {
			points: pts.map((p) => `${p.x},${p.y}`).join(" "),
			strokeWidth: 1.25 * px,
			strokeOpacity: .6,
			strokeDasharray: dashed ? `${4 * px} ${3 * px}` : void 0
		});
	}
	const pts = corners({
		x: shape.x,
		y: shape.y,
		w: shape.w,
		h: shape.h
	}, shape.rotation);
	return /* @__PURE__ */ jsx("polygon", {
		points: pts.map((p) => `${p.x},${p.y}`).join(" "),
		strokeWidth: 1.25 * px,
		strokeOpacity: .6,
		strokeDasharray: dashed ? `${4 * px} ${3 * px}` : void 0
	});
}
/** The rubber band while dragging on empty canvas. */
function WhiteboardMarquee({ color = "var(--wb-accent, #3b82f6)", className }) {
	const interaction = useBoardState((s) => s.interaction);
	const zoom = useBoardState((s) => s.camera.zoom);
	if (interaction.type !== "marquee") return null;
	const b = boxFromPoints(interaction.origin, interaction.current);
	return /* @__PURE__ */ jsx("rect", {
		"data-whiteboard-marquee": "",
		className,
		x: b.x,
		y: b.y,
		width: b.w,
		height: b.h,
		fill: color,
		fillOpacity: .08,
		stroke: color,
		strokeWidth: 1 / zoom,
		pointerEvents: "none"
	});
}
/** The infinite grid behind the canvas: a CSS background that follows the camera (no DOM per dot). */
function WhiteboardGrid({ gap = 24, color = "var(--wb-grid, rgb(148 163 184 / 0.45))", variant = "dots", className }) {
	const camera = useBoardState((s) => s.camera);
	let size = gap * camera.zoom;
	while (size < 10) size *= 2;
	const style = {
		position: "absolute",
		inset: 0,
		pointerEvents: "none",
		backgroundImage: variant === "dots" ? `radial-gradient(circle, ${color} 1px, transparent 1.2px)` : `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
		backgroundSize: `${size}px ${size}px`,
		backgroundPosition: variant === "dots" ? `${camera.x - size / 2}px ${camera.y - size / 2}px` : `${camera.x}px ${camera.y}px`
	};
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		"data-whiteboard-grid": "",
		className,
		style
	});
}
/**
* The in-place text editor: an HTML textarea laid exactly over the shape being edited (rotation and
* zoom included). Enter adds a line; ⌘/Ctrl+Enter or Escape or a click away commits.
*/
function WhiteboardTextEditor({ className }) {
	const { store } = useWhiteboard();
	const editingId = useBoardState((s) => s.editingId);
	const shape = useBoardState((s) => s.editingId ? s.history.present.shapes[s.editingId] : void 0);
	const camera = useBoardState((s) => s.camera);
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.focus({ preventScroll: true });
		el.select();
	}, [editingId]);
	if (!shape || !editingId) return null;
	const pad = shape.kind === "text" ? 2 : 8;
	const tl = worldToScreen(camera, {
		x: shape.x,
		y: shape.y
	});
	const fontSize = shape.style.fontSize * camera.zoom;
	const centered = shape.kind === "rect" || shape.kind === "ellipse" || shape.kind === "diamond";
	const style = {
		position: "absolute",
		left: tl.x,
		top: tl.y,
		width: Math.max(shape.w, shape.kind === "text" ? 40 : 0) * camera.zoom,
		height: shape.h * camera.zoom,
		padding: `${(centered ? Math.max(pad, shape.h / 2 - shape.style.fontSize * LINE_HEIGHT / 2) : pad) * camera.zoom}px ${pad * camera.zoom}px`,
		transform: shape.rotation ? `rotate(${shape.rotation}rad)` : void 0,
		transformOrigin: "center",
		fontSize,
		lineHeight: LINE_HEIGHT,
		color: shape.style.textColor,
		textAlign: shape.style.align === "start" ? "left" : shape.style.align === "end" ? "right" : "center",
		fontFamily: "ui-sans-serif, system-ui, sans-serif",
		background: "transparent",
		border: "none",
		outline: "none",
		resize: "none",
		overflow: "hidden",
		whiteSpace: shape.kind === "text" ? "pre" : "pre-wrap"
	};
	const commit = () => {
		if (ref.current && store.getState().editingId === editingId) store.commitText(editingId, ref.current.value);
	};
	return /* @__PURE__ */ jsx("textarea", {
		ref,
		"aria-label": "Shape text",
		"data-whiteboard-text-editor": "",
		className,
		style,
		defaultValue: shape.text ?? "",
		spellCheck: false,
		onBlur: commit,
		onInput: (e) => {
			if (shape.kind !== "text") return;
			const el = e.currentTarget;
			el.style.width = "0px";
			el.style.width = `${Math.max(40 * camera.zoom, el.scrollWidth + 4)}px`;
			el.style.height = "0px";
			el.style.height = `${el.scrollHeight}px`;
		},
		onKeyDown: (e) => {
			e.stopPropagation();
			if (e.key === "Escape" || e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
				e.preventDefault();
				commit();
				e.currentTarget.closest("[data-whiteboard]")?.focus({ preventScroll: true });
			}
		}
	}, editingId);
}
/** The world bounds of every shape, for minimaps and "fit" buttons a host builds. */
function useBoardBounds() {
	const doc = useBoardState((s) => s.history.present);
	return useMemo(() => shapesInOrder(doc).map(shapeBounds), [doc]);
}
//#endregion
export { DefaultShape, SvgNodeView, WhiteboardCanvas, WhiteboardGrid, WhiteboardMarquee, WhiteboardSelection, WhiteboardShapes, WhiteboardTextEditor, reactSvgAttrs, useBoardBounds };
