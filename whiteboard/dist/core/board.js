import { add, boxFromPoints, boxesIntersect, dist, point, sub } from "./geometry.js";
import { DEFAULT_STYLE, defaultCreateId, hitShape, holdsText, isPathShape, pathFromWorld, shapeBounds, shapeCenter, worldPoints } from "./shapes.js";
import { EMPTY_DOC, addShapes, expandGroups, group, mapShapes, removeShapes, reorder, shapesInOrder, ungroup, updateShapes } from "./doc.js";
import { canRedo, canUndo, createHistory, pushHistory, redo, replacePresent, undo } from "./history.js";
import { DEFAULT_SIMPLIFY_TOLERANCE, simplify, streamlinePoint } from "./smoothing.js";
import { DEFAULT_CAMERA, DEFAULT_ZOOM_LIMITS, ZOOM_STEP, fitBounds, panBy, zoomAt } from "./camera.js";
import { RESIZE_HANDLES, constrainAxis, dragBox, handlePoint, moveEndpoint, moveShapes, resizeSelection, rotateShapes, rotationDelta, selectionBounds, snapToAngle } from "./transform.js";
import { estimateMeasurer, measureBlock } from "./text.js";
//#region src/core/board.ts
/** Every tool, in toolbar order. */
const TOOLS = [
	"select",
	"hand",
	"rect",
	"ellipse",
	"diamond",
	"line",
	"arrow",
	"text",
	"sticky",
	"draw"
];
/** Screen-pixel sizes of the selection chrome; the hit test divides them by the zoom. */
const HANDLE_PX = 8;
/** How far the rotate knob sits above the selection's top edge, in screen pixels. */
const ROTATE_OFFSET_PX = 22;
/** How close (screen pixels) the pointer must come to a thin shape or a handle to hit it. */
const HIT_TOLERANCE_PX = 6;
/** Sizes a click (no drag) gives each creating tool, in world units. */
const CLICK_SIZES = {
	rect: {
		w: 160,
		h: 100
	},
	ellipse: {
		w: 140,
		h: 100
	},
	diamond: {
		w: 120,
		h: 120
	},
	sticky: {
		w: 180,
		h: 180
	},
	line: {
		w: 160,
		h: 0
	},
	arrow: {
		w: 160,
		h: 0
	}
};
/** Room left around content by "zoom to fit", clear of the floating controls. */
const FIT_PADDING_PX = 64;
/** A drag shorter than this (screen px) counts as a click. */
const CLICK_SLOP_PX = 3;
/** Pasted and duplicated shapes land this far from their source. */
const PASTE_OFFSET = 16;
const IDLE = { type: "idle" };
const CANVAS = { type: "canvas" };
function sameTarget(a, b) {
	if (a.type !== b.type) return false;
	if (a.type === "shape" && b.type === "shape") return a.id === b.id;
	if (a.type === "handle" && b.type === "handle") return a.handle === b.handle;
	if (a.type === "endpoint" && b.type === "endpoint") return a.index === b.index;
	return true;
}
/** Record `before → present` as one undo step (a finished drag). */
function commitFrom(h, before, limit) {
	if (h.present === before) return h;
	return pushHistory({
		...h,
		present: before
	}, h.present, limit);
}
/** Is a lone line or arrow selected (it shows endpoint handles instead of a box)? */
function lonePath(shapes) {
	const s = shapes[0];
	return shapes.length === 1 && s && isPathShape(s) && s.kind !== "draw" ? s : null;
}
/** The box and rotation the selection chrome draws around, or null with nothing selected. */
function selectionFrame(shapes) {
	const s = shapes[0];
	if (shapes.length === 1 && s) return {
		box: {
			x: s.x,
			y: s.y,
			w: s.w,
			h: s.h
		},
		rotation: s.rotation
	};
	const box = selectionBounds(shapes);
	return box ? {
		box,
		rotation: 0
	} : null;
}
/** Where the rotate knob sits for a frame at `zoom`. */
function rotateKnob(frame, zoom) {
	const top = handlePoint(frame.box, frame.rotation, "n");
	const off = 22 / zoom;
	return add(top, point(Math.sin(frame.rotation) * off, -Math.cos(frame.rotation) * off));
}
/** Create a framework-free board engine (document, history, selection, camera, tool and pointer state machine). */
function createBoardStore(options = {}) {
	const createId = options.createId ?? defaultCreateId;
	const measurer = options.measurer ?? estimateMeasurer;
	const limit = options.historyLimit ?? 200;
	const zoomLimits = options.zoomLimits ?? DEFAULT_ZOOM_LIMITS;
	const streamline = options.streamline ?? .45;
	const canAdd = options.canAdd ?? (() => true);
	let clipboard = [];
	let state = {
		history: createHistory(options.doc ?? EMPTY_DOC),
		selection: /* @__PURE__ */ new Set(),
		camera: options.camera ?? DEFAULT_CAMERA,
		tool: options.tool ?? "select",
		toolLocked: false,
		style: options.style ?? DEFAULT_STYLE,
		interaction: IDLE,
		editingId: null,
		hover: CANVAS
	};
	const listeners = /* @__PURE__ */ new Set();
	function set(patch) {
		const prev = state;
		state = {
			...state,
			...patch
		};
		for (const l of listeners) l(state, prev);
	}
	const doc = () => state.history.present;
	const selectedShapes = () => shapesInOrder(doc()).filter((s) => state.selection.has(s.id));
	const live = (next) => replacePresent(state.history, next);
	const record = (next) => pushHistory(state.history, next, limit);
	function hitTest(world) {
		const z = state.camera.zoom;
		const tol = 6 / z;
		if (state.tool === "select") {
			const sel = selectedShapes().filter((s) => !s.locked);
			const path = lonePath(sel);
			if (path) {
				const i = worldPoints(path).findIndex((p) => dist(p, world) <= 7 / z);
				if (i >= 0) return {
					type: "endpoint",
					index: i
				};
			} else {
				const frame = selectionFrame(sel);
				if (frame) {
					if (dist(rotateKnob(frame, z), world) <= 7 / z) return { type: "rotate" };
					for (const handle of RESIZE_HANDLES) if (dist(handlePoint(frame.box, frame.rotation, handle), world) <= 7 / z) return {
						type: "handle",
						handle
					};
				}
			}
		}
		const shapes = shapesInOrder(doc());
		for (let i = shapes.length - 1; i >= 0; i--) {
			const s = shapes[i];
			if (s && !s.locked && hitShape(s, world, tol)) return {
				type: "shape",
				id: s.id
			};
		}
		return CANVAS;
	}
	function newShape(kind, box, extra = {}) {
		const style = kind === "sticky" ? {
			...state.style,
			fill: state.style.fill === "none" ? "#fef08a" : state.style.fill,
			textColor: "#1e293b",
			align: "start",
			stroke: "none"
		} : state.style;
		const base = {
			id: createId(),
			x: box.x,
			y: box.y,
			w: box.w,
			h: box.h,
			rotation: 0,
			style
		};
		if (kind === "line" || kind === "arrow" || kind === "draw") return {
			...base,
			...extra,
			kind,
			points: [point(0, 0)]
		};
		return {
			...base,
			...extra,
			kind
		};
	}
	function afterCreate(id) {
		const tool = state.toolLocked || state.tool === "draw" ? state.tool : "select";
		set({
			selection: /* @__PURE__ */ new Set([id]),
			tool
		});
	}
	function pointerDown(p) {
		if (state.interaction.type !== "idle") return;
		if (state.editingId) set({ editingId: null });
		if (p.button === 1 || state.tool === "hand" || p.panKey) {
			set({ interaction: {
				type: "pan",
				start: p.screen,
				camera: state.camera
			} });
			return;
		}
		if (p.button !== 0) return;
		const before = doc();
		const tool = state.tool;
		if (tool === "select") {
			const target = hitTest(p.world);
			if (target.type === "endpoint") {
				const path = lonePath(selectedShapes());
				if (path) set({ interaction: {
					type: "endpoint",
					index: target.index,
					original: path,
					before
				} });
				return;
			}
			if (target.type === "handle") {
				set({ interaction: {
					type: "resize",
					handle: target.handle,
					originals: selectedShapes().filter((s) => !s.locked),
					before
				} });
				return;
			}
			if (target.type === "rotate") {
				const originals = selectedShapes().filter((s) => !s.locked);
				const frame = selectionFrame(originals);
				if (!frame) return;
				const only = originals[0];
				set({ interaction: {
					type: "rotate",
					pivot: originals.length === 1 && only ? shapeCenter(only) : point(frame.box.x + frame.box.w / 2, frame.box.y + frame.box.h / 2),
					start: p.world,
					base: frame.rotation,
					originals,
					before
				} });
				return;
			}
			if (target.type === "shape") {
				const ids = expandGroups(doc(), [target.id]);
				let selection;
				if (p.shift) {
					const next = new Set(state.selection);
					const on = !next.has(target.id);
					for (const id of ids) if (on) next.add(id);
					else next.delete(id);
					selection = next;
				} else selection = state.selection.has(target.id) ? state.selection : ids;
				let originals = shapesInOrder(doc()).filter((s) => selection.has(s.id) && !s.locked);
				let history = state.history;
				if (p.alt && originals.length > 0) {
					const copies = duplicateShapes(originals, 0);
					history = live(addShapes(doc(), copies));
					selection = new Set(copies.map((s) => s.id));
					originals = copies;
				}
				set({
					selection,
					history,
					interaction: {
						type: "move",
						start: p.world,
						originals,
						before
					}
				});
				return;
			}
			set({
				selection: p.shift ? state.selection : /* @__PURE__ */ new Set(),
				interaction: {
					type: "marquee",
					origin: p.world,
					current: p.world,
					base: p.shift ? state.selection : /* @__PURE__ */ new Set()
				}
			});
			return;
		}
		if (tool === "text") {
			const block = measureBlock(" ", state.style.fontSize, measurer);
			const s = newShape("text", {
				x: p.world.x,
				y: p.world.y - block.h / 2,
				w: block.w * 6,
				h: block.h
			}, { text: "" });
			if (!canAdd(s)) return;
			set({
				history: record(addShapes(doc(), [s])),
				selection: /* @__PURE__ */ new Set([s.id]),
				editingId: s.id,
				tool: state.toolLocked ? "text" : "select"
			});
			return;
		}
		if (tool === "draw") {
			const s = newShape("draw", {
				x: p.world.x,
				y: p.world.y,
				w: 0,
				h: 0
			});
			if (!canAdd(s)) return;
			set({
				history: live(addShapes(doc(), [s])),
				selection: /* @__PURE__ */ new Set(),
				interaction: {
					type: "draw",
					id: s.id,
					raw: [p.world],
					before
				}
			});
			return;
		}
		const kind = tool;
		const s = kind === "line" || kind === "arrow" ? newShape(kind, {
			x: p.world.x,
			y: p.world.y,
			w: 0,
			h: 0
		}) : newShape(kind, {
			x: p.world.x,
			y: p.world.y,
			w: 0,
			h: 0
		}, kind === "sticky" ? { text: "" } : {});
		if (!canAdd(s)) return;
		set({
			history: live(addShapes(doc(), [s])),
			selection: /* @__PURE__ */ new Set([s.id]),
			interaction: {
				type: "create",
				kind,
				origin: p.world,
				screen: p.screen,
				id: s.id,
				before
			}
		});
	}
	function pointerMove(p) {
		const it = state.interaction;
		switch (it.type) {
			case "idle": {
				const hover = hitTest(p.world);
				if (!sameTarget(hover, state.hover)) set({ hover });
				return;
			}
			case "pan":
				set({ camera: {
					...it.camera,
					x: it.camera.x + p.screen.x - it.start.x,
					y: it.camera.y + p.screen.y - it.start.y
				} });
				return;
			case "marquee": {
				const box = boxFromPoints(it.origin, p.world);
				const hit = shapesInOrder(doc()).filter((s) => !s.locked && boxesIntersect(box, shapeBounds(s))).map((s) => s.id);
				set({
					interaction: {
						...it,
						current: p.world
					},
					selection: /* @__PURE__ */ new Set([...it.base, ...expandGroups(doc(), hit)])
				});
				return;
			}
			case "move": {
				const raw = sub(p.world, it.start);
				const delta = p.shift ? constrainAxis(raw) : raw;
				set({ history: live(updateShapes(doc(), moveShapes(it.originals, delta))) });
				return;
			}
			case "resize":
				set({ history: live(updateShapes(doc(), resizeSelection(it.originals, it.handle, p.world, p.shift))) });
				return;
			case "rotate": {
				const delta = rotationDelta(it.pivot, it.start, p.world, it.base, p.shift);
				set({ history: live(updateShapes(doc(), rotateShapes(it.originals, it.pivot, delta))) });
				return;
			}
			case "endpoint": {
				const pts = worldPoints(it.original);
				const other = pts[it.index === 0 ? pts.length - 1 : 0];
				const to = p.shift && other ? snapToAngle(other, p.world) : p.world;
				set({ history: live(updateShapes(doc(), [moveEndpoint(it.original, it.index, to)])) });
				return;
			}
			case "create": {
				const s = doc().shapes[it.id];
				if (!s) return;
				if (isPathShape(s)) {
					const end = p.shift ? snapToAngle(it.origin, p.world) : p.world;
					set({ history: live(updateShapes(doc(), [pathFromWorld(s, [it.origin, end])])) });
					return;
				}
				const b = dragBox(it.origin, p.world, p.shift);
				set({ history: live(updateShapes(doc(), [{
					...s,
					...b
				}])) });
				return;
			}
			case "draw": {
				const s = doc().shapes[it.id];
				if (!s || !isPathShape(s)) return;
				const next = streamlinePoint(it.raw.at(-1), p.world, streamline);
				const raw = [...it.raw, next];
				set({
					interaction: {
						...it,
						raw
					},
					history: live(updateShapes(doc(), [pathFromWorld(s, raw)]))
				});
				return;
			}
		}
	}
	function pointerUp(p) {
		const it = state.interaction;
		switch (it.type) {
			case "idle": return;
			case "pan":
			case "marquee":
				set({ interaction: IDLE });
				return;
			case "move":
			case "resize":
			case "rotate":
			case "endpoint":
				set({
					interaction: IDLE,
					history: commitFrom(state.history, it.before, limit)
				});
				return;
			case "create": {
				const s = doc().shapes[it.id];
				if (!s) {
					set({ interaction: IDLE });
					return;
				}
				let finished = s;
				if (dist(p.screen, it.screen) < 3) {
					const size = CLICK_SIZES[it.kind];
					finished = isPathShape(s) ? pathFromWorld(s, [it.origin, point(it.origin.x + size.w, it.origin.y)]) : {
						...s,
						x: it.origin.x - size.w / 2,
						y: it.origin.y - size.h / 2,
						w: size.w,
						h: size.h
					};
				}
				const history = commitFrom(replacePresent(state.history, updateShapes(doc(), [finished])), it.before, limit);
				set({
					interaction: IDLE,
					history,
					editingId: it.kind === "sticky" ? it.id : null
				});
				afterCreate(it.id);
				return;
			}
			case "draw": {
				const s = doc().shapes[it.id];
				if (!s || !isPathShape(s)) {
					set({ interaction: IDLE });
					return;
				}
				const finished = pathFromWorld(s, simplify(it.raw, DEFAULT_SIMPLIFY_TOLERANCE / state.camera.zoom));
				set({
					interaction: IDLE,
					history: commitFrom(replacePresent(state.history, updateShapes(doc(), [finished])), it.before, limit)
				});
				afterCreate(it.id);
				return;
			}
		}
	}
	function cancel() {
		const it = state.interaction;
		if (it.type === "idle") return;
		if ("before" in it) set({
			history: replacePresent(state.history, it.before),
			interaction: IDLE
		});
		else if (it.type === "pan") set({
			camera: it.camera,
			interaction: IDLE
		});
		else set({
			interaction: IDLE,
			selection: it.base
		});
	}
	function duplicateShapes(shapes, offset) {
		const groups = /* @__PURE__ */ new Map();
		return shapes.map((s) => {
			const groupId = s.groupId ? groups.get(s.groupId) ?? groups.set(s.groupId, createId()).get(s.groupId) : void 0;
			return {
				...s,
				id: createId(),
				x: s.x + offset,
				y: s.y + offset,
				groupId
			};
		});
	}
	function insertCopies(source) {
		const copies = duplicateShapes(source, 16).filter(canAdd);
		if (copies.length === 0) return;
		set({
			history: record(addShapes(doc(), copies)),
			selection: new Set(copies.map((s) => s.id))
		});
	}
	function change(fn) {
		const next = fn(doc());
		if (next !== doc()) set({ history: record(next) });
	}
	function startEditing(id) {
		const s = doc().shapes[id];
		if (s && holdsText(s) && !s.locked) set({
			editingId: id,
			selection: /* @__PURE__ */ new Set([id])
		});
	}
	function commitText(id, text) {
		const s = doc().shapes[id];
		set({ editingId: null });
		if (!s) return;
		if (s.kind === "text" && text.trim() === "") {
			set({
				history: record(removeShapes(doc(), /* @__PURE__ */ new Set([id]))),
				selection: /* @__PURE__ */ new Set()
			});
			return;
		}
		if ((s.text ?? "") === text) return;
		const sized = s.kind === "text" ? {
			...s,
			text,
			...measureBlock(text, s.style.fontSize, measurer)
		} : {
			...s,
			text
		};
		set({ history: record(updateShapes(doc(), [sized])) });
	}
	function zoomBy(factor, at) {
		set({ camera: zoomAt(state.camera, at, state.camera.zoom * factor, zoomLimits) });
	}
	function zoomToFit(viewport) {
		const shapes = state.selection.size > 0 ? selectedShapes() : shapesInOrder(doc());
		const box = selectionBounds(shapes);
		set({ camera: box ? fitBounds(box, viewport, 64, zoomLimits) : DEFAULT_CAMERA });
	}
	function run(command, viewport) {
		const sel = state.selection;
		const center = viewport ? point(viewport.w / 2, viewport.h / 2) : point(0, 0);
		switch (command) {
			case "undo":
				if (!canUndo(state.history)) return false;
				set({
					history: undo(state.history),
					selection: /* @__PURE__ */ new Set(),
					editingId: null
				});
				return true;
			case "redo":
				if (!canRedo(state.history)) return false;
				set({
					history: redo(state.history),
					selection: /* @__PURE__ */ new Set(),
					editingId: null
				});
				return true;
			case "delete":
				if (sel.size === 0) return false;
				set({
					history: record(removeShapes(doc(), new Set(selectedShapes().filter((s) => !s.locked).map((s) => s.id)))),
					selection: /* @__PURE__ */ new Set()
				});
				return true;
			case "duplicate":
				if (sel.size === 0) return false;
				insertCopies(selectedShapes());
				return true;
			case "selectAll":
				set({
					selection: new Set(shapesInOrder(doc()).filter((s) => !s.locked).map((s) => s.id)),
					tool: "select"
				});
				return true;
			case "group":
				if (sel.size < 2) return false;
				change((d) => group(d, sel, createId()));
				return true;
			case "ungroup":
				if (!selectedShapes().some((s) => s.groupId)) return false;
				change((d) => ungroup(d, sel));
				return true;
			case "toFront":
			case "forward":
			case "backward":
			case "toBack": {
				if (sel.size === 0) return false;
				const move = command;
				change((d) => reorder(d, sel, move));
				return true;
			}
			case "copy":
				if (sel.size === 0) return false;
				clipboard = selectedShapes();
				return true;
			case "cut":
				if (sel.size === 0) return false;
				clipboard = selectedShapes();
				return run("delete");
			case "paste":
				if (clipboard.length === 0) return false;
				insertCopies(clipboard);
				clipboard = duplicateShapes(clipboard, 16);
				return true;
			case "zoomIn":
				zoomBy(ZOOM_STEP, center);
				return true;
			case "zoomOut":
				zoomBy(1 / ZOOM_STEP, center);
				return true;
			case "zoomReset":
				set({ camera: zoomAt(state.camera, center, 1, zoomLimits) });
				return true;
			case "zoomFit":
				if (!viewport) return false;
				zoomToFit(viewport);
				return true;
			case "escape":
				if (state.interaction.type !== "idle") cancel();
				else if (state.editingId) set({ editingId: null });
				else if (sel.size > 0) set({ selection: /* @__PURE__ */ new Set() });
				else if (state.tool !== "select") set({ tool: "select" });
				else return false;
				return true;
			default: {
				const tool = TOOLS.find((t) => `tool:${t}` === command);
				if (!tool) return false;
				set({
					tool,
					selection: tool === "select" ? state.selection : /* @__PURE__ */ new Set()
				});
				return true;
			}
		}
	}
	return {
		getState: () => state,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		doc,
		selectedShapes,
		hitTest,
		pointerDown,
		pointerMove,
		pointerUp,
		cancel,
		doubleClick(world) {
			const target = hitTest(world);
			if (target.type === "shape") {
				startEditing(target.id);
				return;
			}
			if (target.type === "canvas" && state.tool === "select") {
				const block = measureBlock(" ", state.style.fontSize, measurer);
				const s = newShape("text", {
					x: world.x,
					y: world.y - block.h / 2,
					w: block.w * 6,
					h: block.h
				}, { text: "" });
				if (canAdd(s)) set({
					history: record(addShapes(doc(), [s])),
					selection: /* @__PURE__ */ new Set([s.id]),
					editingId: s.id
				});
			}
		},
		setTool: (tool) => set({
			tool,
			selection: tool === "select" ? state.selection : /* @__PURE__ */ new Set(),
			editingId: null
		}),
		setToolLocked: (toolLocked) => set({ toolLocked }),
		setStyle(patch) {
			const style = {
				...state.style,
				...patch
			};
			const ids = state.selection;
			set({
				style,
				history: ids.size > 0 ? record(mapShapes(doc(), ids, (s) => ({
					...s,
					style: {
						...s.style,
						...patch
					}
				}))) : state.history
			});
		},
		select: (ids) => set({ selection: expandGroups(doc(), ids) }),
		setDoc(next, opts) {
			if (next === doc() && !opts?.camera) return;
			const keep = new Set([...state.selection].filter((id) => next.shapes[id]));
			set({
				history: opts?.record ? record(next) : replacePresent(state.history, next),
				selection: keep,
				...opts?.camera ? { camera: opts.camera } : {}
			});
		},
		change,
		setCamera: (camera) => set({ camera }),
		zoomBy,
		zoomToFit,
		startEditing,
		commitText,
		stopEditing: () => set({ editingId: null }),
		nudge(dx, dy) {
			const shapes = selectedShapes().filter((s) => !s.locked);
			if (shapes.length > 0) set({ history: record(updateShapes(doc(), moveShapes(shapes, point(dx, dy)))) });
			else set({ camera: panBy(state.camera, -dx * state.camera.zoom, -dy * state.camera.zoom) });
		},
		run,
		canUndo: () => canUndo(state.history),
		canRedo: () => canRedo(state.history)
	};
}
//#endregion
export { CLICK_SIZES, CLICK_SLOP_PX, FIT_PADDING_PX, HANDLE_PX, HIT_TOLERANCE_PX, PASTE_OFFSET, ROTATE_OFFSET_PX, TOOLS, createBoardStore, rotateKnob, selectionFrame };
