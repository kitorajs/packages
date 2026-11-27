import { DROP_OPERATIONS } from "./vocabulary.js";
import { ORIGIN, pointRect, subtract, translateRect } from "./geometry.js";
import { checkActivation, resolveActivation } from "./activation.js";
import { MAX_INSIDE_BAND, pointerWithin, positionInRect } from "./collision.js";
import { applyModifiers } from "./modifiers.js";
import { isSelfDrop } from "./moves.js";
import { NO_KEYS } from "./types.js";
//#region src/core/engine.ts
/**
* The OS convention (D60): Ctrl+Shift (Windows / Linux) or Cmd+Alt (macOS)
* links, Alt or Ctrl copies, nothing moves. Pass `operationFor` to change it.
*/
function operationForKeys(keys) {
	if (keys.ctrl && keys.shift || keys.meta && keys.alt) return "link";
	if (keys.alt || keys.ctrl) return "copy";
	return "move";
}
/** Midpoint factor, for `pointFor`. */
const HALF = .5;
const IDLE_STATE = {
	phase: "idle",
	source: null,
	origin: null,
	pointer: null,
	transform: ORIGIN,
	over: null,
	operation: "move",
	projection: null
};
function isPromiseLike(value) {
	return typeof value === "object" && value !== null && "then" in value && typeof value.then === "function";
}
/** The engine; see `DndEngine` and the invariants at the top of this file. */
function createDndEngine(options = {}) {
	const activation = resolveActivation(options.activation);
	const detect = options.collision ?? pointerWithin;
	const now = options.now ?? (() => Date.now());
	const operationFor = options.operationFor ?? operationForKeys;
	const draggables = /* @__PURE__ */ new Map();
	const droppables = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	const monitors = /* @__PURE__ */ new Set();
	/** Registered virtual lists by container (D46). */
	const virtuals = /* @__PURE__ */ new Map();
	/**
	* Stand-in targets for unmounted items of a virtual list, made by
	* `revealVirtual` for the current drag only. A registered target with the
	* same id (the row, once mounted) always wins over its ghost.
	*/
	const ghosts = /* @__PURE__ */ new Map();
	/** A target spec by id: the registered one, else its ghost. */
	const specOf = (id) => droppables.get(id) ?? ghosts.get(id);
	let state = IDLE_STATE;
	let drag = null;
	/**
	* True while `onMove` runs. A synchronous commit (React's `flushSync`)
	* re-renders the list and re-registers the source under its new index
	* before `onMove` returns; that unregister is part of the drop, not a removal (D97).
	*/
	let committing = false;
	const publish = (next) => {
		state = next;
		for (const listener of listeners) listener();
	};
	const emit = (key, ...args) => {
		for (const monitor of monitors) {
			const fn = monitor[key];
			if (typeof fn === "function") Reflect.apply(fn, monitor, args);
		}
	};
	/** The operations a drop of `source` on `spec` may perform: the target's, narrowed by the source's own (D39). */
	const operationsFor = (spec, source) => {
		const own = draggables.get(source.id)?.operations;
		const allowed = spec.operations ?? DROP_OPERATIONS;
		return own ? allowed.filter((op) => own.includes(op)) : allowed;
	};
	const accepts = (spec, source) => {
		if (spec.disabled) return false;
		if (spec.id !== source.id && source.ids.includes(spec.id)) return false;
		if (operationsFor(spec, source).length === 0) return false;
		if (spec.accepts && (source.type === void 0 || !spec.accepts.includes(source.type))) return false;
		return spec.accept ? spec.accept(source) : true;
	};
	const measure = (spec, source) => {
		if (!accepts(spec, source)) return null;
		const rect = spec.getRect();
		return rect ? {
			spec,
			rect
		} : null;
	};
	const measureAll = (active) => {
		active.sourceRect = active.spec.getRect?.() ?? null;
		active.targets = /* @__PURE__ */ new Map();
		for (const spec of droppables.values()) {
			const m = measure(spec, active.source);
			if (m) active.targets.set(spec.id, m);
		}
		for (const spec of ghosts.values()) {
			if (droppables.has(spec.id)) continue;
			const m = measure(spec, active.source);
			if (m) active.targets.set(spec.id, m);
		}
	};
	/** A ghost target for unmounted item `id` of `pin`: the list's item options (from a registered sibling), the index geometry for its box. */
	const ghostFor = (pin, id) => {
		const getRect = () => {
			const index = pin.indexOf(id);
			return index < 0 ? null : pin.rectAt(index);
		};
		for (const spec of droppables.values()) if (spec.kind === "item" && spec.container === pin.container) return {
			...spec,
			id,
			getRect,
			disabled: void 0
		};
		return {
			id,
			kind: "item",
			container: pin.container,
			getRect
		};
	};
	/** Pins the batch's items in every virtual list that holds them (D46). */
	const pinBatch = (active) => {
		for (const pin of virtuals.values()) {
			const indexes = active.source.ids.map((id) => pin.indexOf(id)).filter((i) => i >= 0);
			if (indexes.length === 0) continue;
			pin.pin(indexes);
			active.pinned.push(pin);
		}
	};
	const releaseVirtual = (active) => {
		for (const pin of active.pinned.splice(0)) pin.pin([]);
		ghosts.clear();
	};
	const depthOf = (id) => {
		const seen = /* @__PURE__ */ new Set();
		let depth = 0;
		let parent = specOf(id)?.parent;
		while (parent !== void 0 && !seen.has(parent)) {
			seen.add(parent);
			depth++;
			parent = droppables.get(parent)?.parent;
		}
		return depth;
	};
	const isAncestor = (ancestor, id) => {
		const seen = /* @__PURE__ */ new Set();
		let parent = specOf(id)?.parent;
		while (parent !== void 0 && !seen.has(parent)) {
			if (parent === ancestor) return true;
			seen.add(parent);
			parent = droppables.get(parent)?.parent;
		}
		return false;
	};
	/** Default nesting rule (D58): the best hit, unless a deeper hit sits inside it; then the deepest such. */
	const defaultResolve = (candidates) => {
		const best = candidates[0];
		if (!best) return null;
		let chosen = best;
		for (const c of candidates) if (c.depth > chosen.depth && isAncestor(best.id, c.id)) chosen = c;
		return chosen.id;
	};
	const allowedOperation = (spec, source, wanted) => {
		const allowed = operationsFor(spec, source);
		return allowed.includes(wanted) ? wanted : allowed[0] ?? "move";
	};
	const positionFor = (spec, rect, pointer) => {
		if (spec.kind === "container") return "inside";
		return positionInRect(rect, pointer, {
			axis: spec.axis ?? "y",
			insideBand: spec.insideBand,
			direction: spec.direction
		});
	};
	const projectionFor = (active, over, operation) => {
		const target = active.targets.get(over.id)?.spec;
		const item = target?.kind === "item" ? target : null;
		const base = {
			ids: active.source.ids,
			from: {
				container: active.source.container,
				index: active.source.index
			},
			to: {
				container: item ? item.container : over.id,
				target: item ? over.id : null,
				position: over.position
			},
			operation
		};
		const op = item?.strategy === "swap" ? {
			...base,
			strategy: "swap"
		} : base;
		return options.project ? options.project(op, {
			source: active.source,
			over,
			pointer: active.pointer,
			origin: active.origin
		}) : op;
	};
	/** Re-runs modifiers and collision for the current pointer, publishes, and emits move / over. */
	const update = (active) => {
		const raw = subtract(active.pointer, active.origin);
		const modifiers = [...options.modifiers ?? [], ...active.spec.modifiers ?? []];
		const transform = applyModifiers(modifiers, {
			transform: raw,
			pointer: active.pointer,
			origin: active.origin,
			sourceRect: active.sourceRect
		});
		const dragRect = active.sourceRect ? translateRect(active.sourceRect, transform) : pointRect(active.pointer);
		const targets = [...active.targets.values()].map((m) => ({
			id: m.spec.id,
			rect: m.rect
		}));
		const previous = active.over?.id ?? null;
		const candidates = detect({
			pointer: active.pointer,
			dragRect,
			targets,
			direction: active.direction,
			previous
		}).filter((h) => active.targets.has(h.id)).map((h) => ({
			...h,
			depth: depthOf(h.id)
		}));
		let overId = (options.resolveTarget ?? defaultResolve)(candidates);
		if (overId === null && previous !== null && active.targets.get(previous)?.spec.sticky) overId = previous;
		const measured = overId === null ? void 0 : active.targets.get(overId);
		const over = measured ? {
			id: measured.spec.id,
			kind: measured.spec.kind,
			position: positionFor(measured.spec, measured.rect, active.pointer),
			rect: measured.rect
		} : null;
		const operation = measured ? allowedOperation(measured.spec, active.source, operationFor(active.keys)) : operationFor(active.keys);
		const overChanged = over?.id !== active.over?.id || over?.position !== active.over?.position;
		active.over = over;
		publish({
			phase: "dragging",
			source: active.source,
			origin: active.origin,
			pointer: active.pointer,
			transform,
			over,
			operation,
			projection: over ? projectionFor(active, over, operation) : null
		});
		emit("onDragMove", state);
		if (overChanged) emit("onDragOver", state);
	};
	const abort = (active) => {
		drag = null;
		publish(IDLE_STATE);
		emit("onDragAbort", active.source);
	};
	const end = (active, reason, op, committed, error) => {
		const event = error === void 0 ? {
			source: active.source,
			reason,
			op,
			committed
		} : {
			source: active.source,
			reason,
			op,
			committed,
			error
		};
		releaseVirtual(active);
		drag = null;
		publish(IDLE_STATE);
		emit("onDragEnd", event);
		return event;
	};
	const activate = (active) => {
		if (options.onBeforeDragStart?.(active.source) === false) {
			abort(active);
			return;
		}
		pinBatch(active);
		measureAll(active);
		publish({
			...state,
			phase: "dragging",
			pointer: active.pointer
		});
		emit("onDragStart", state);
		update(active);
	};
	const evaluatePending = (active) => {
		const verdict = checkActivation(active.constraint, active.origin, active.pointer, now() - active.startedAt);
		if (verdict === "activate") activate(active);
		else if (verdict === "abort") abort(active);
	};
	const setDropping = () => publish({
		...state,
		phase: "dropping"
	});
	const drop = async (active) => {
		const over = active.over;
		const op = state.projection;
		if (!over) return end(active, "outside", null, false);
		if (!op) return end(active, "invalid", null, false);
		if (isSelfDrop(op) && op.operation === "move") return end(active, "drop", null, true);
		const target = active.targets.get(over.id)?.spec;
		const verdict = target?.acceptDrop ? target.acceptDrop(active.source, op) : true;
		if (isPromiseLike(verdict)) {
			setDropping();
			if (!await verdict) return end(active, "invalid", null, false);
		} else if (!verdict) return end(active, "invalid", null, false);
		try {
			committing = true;
			const result = options.onMove?.(op, active.source);
			if (isPromiseLike(result)) {
				if (state.phase !== "dropping") setDropping();
				await result;
			}
		} catch (error) {
			return end(active, "drop", op, false, error);
		} finally {
			committing = false;
		}
		return end(active, "drop", op, true);
	};
	const context = {
		engineId: Math.random().toString(36).slice(2, 10),
		press(input) {
			if (drag || state.phase !== "idle") return false;
			const spec = draggables.get(input.id);
			if (!spec || spec.disabled) return false;
			const selected = input.ids && input.ids.length > 0 ? input.ids : (options.selection?.(input.id) ?? []).filter((id) => draggables.has(id));
			const ids = [input.id, ...new Set(selected.filter((id) => id !== input.id))];
			const source = {
				id: spec.id,
				ids,
				container: spec.container,
				index: spec.index,
				data: spec.data,
				type: spec.type,
				kind: input.kind,
				keys: input.keys ?? NO_KEYS
			};
			const active = {
				source,
				spec,
				origin: input.pointer,
				startedAt: now(),
				constraint: activation[input.kind],
				pointer: input.pointer,
				keys: input.keys ?? NO_KEYS,
				direction: ORIGIN,
				sourceRect: null,
				targets: /* @__PURE__ */ new Map(),
				over: null,
				pinned: []
			};
			drag = active;
			publish({
				...IDLE_STATE,
				phase: "pending",
				source,
				origin: input.pointer,
				pointer: input.pointer
			});
			emit("onDragPending", state);
			evaluatePending(active);
			return true;
		},
		move(pointer, keys) {
			const active = drag;
			if (!active || state.phase === "dropping") return;
			const delta = subtract(pointer, active.pointer);
			active.direction = {
				x: delta.x === 0 ? active.direction.x : Math.sign(delta.x),
				y: delta.y === 0 ? active.direction.y : Math.sign(delta.y)
			};
			active.pointer = pointer;
			if (keys) active.keys = keys;
			if (state.phase === "pending") evaluatePending(active);
			else update(active);
		},
		setKeys(keys) {
			const active = drag;
			if (!active) return;
			active.keys = keys;
			if (state.phase === "dragging") update(active);
		},
		tick() {
			if (drag && state.phase === "pending") evaluatePending(drag);
		},
		async release() {
			const active = drag;
			if (!active || state.phase === "dropping") return null;
			if (state.phase === "pending") {
				abort(active);
				return null;
			}
			return drop(active);
		},
		cancel(reason) {
			const active = drag;
			if (!active || state.phase === "dropping") return;
			if (state.phase === "pending") abort(active);
			else end(active, reason, null, false);
		},
		getState: () => state,
		activationFor: (kind) => activation[kind],
		pointFor(targetId, position) {
			const spec = specOf(targetId);
			const rect = drag?.targets.get(targetId)?.rect ?? spec?.getRect() ?? null;
			if (!spec || !rect) return null;
			if (spec.kind === "container" || position === void 0 || position === "inside") return {
				x: rect.left + rect.width * HALF,
				y: rect.top + rect.height * HALF
			};
			const band = Math.min(MAX_INSIDE_BAND, Math.max(0, spec.insideBand ?? 0));
			const edgeShare = (MAX_INSIDE_BAND - band) * HALF;
			const along = (spec.axis === "x" && spec.direction === "rtl" ? position === "after" : position === "before") ? edgeShare : 1 - edgeShare;
			return spec.axis === "x" ? {
				x: rect.left + rect.width * along,
				y: rect.top + rect.height * HALF
			} : {
				x: rect.left + rect.width * HALF,
				y: rect.top + rect.height * along
			};
		},
		accepts(targetId) {
			const spec = specOf(targetId);
			if (!spec) return false;
			return drag ? accepts(spec, drag.source) : true;
		},
		remeasure() {
			if (!drag || state.phase !== "dragging") return;
			measureAll(drag);
			update(drag);
		},
		virtualAt(id) {
			for (const pin of virtuals.values()) {
				const index = pin.indexOf(id);
				if (index >= 0) return {
					container: pin.container,
					index,
					count: pin.count()
				};
			}
			return null;
		},
		virtualIdAt: (container, index) => virtuals.get(container)?.idAt(index),
		revealVirtual(container, index) {
			const pin = virtuals.get(container);
			const id = pin?.idAt(index);
			if (!pin || id === void 0) return null;
			pin.reveal(index);
			if (droppables.has(id)) return id;
			const ghost = ghostFor(pin, id);
			ghosts.set(id, ghost);
			if (drag && state.phase === "dragging") {
				const m = measure(ghost, drag.source);
				if (m) drag.targets.set(id, m);
			}
			return id;
		}
	};
	const subscribe = (listener) => {
		listeners.add(listener);
		return () => {
			listeners.delete(listener);
		};
	};
	const monitor = (m) => {
		monitors.add(m);
		return () => {
			monitors.delete(m);
		};
	};
	const cancel = () => context.cancel("programmatic");
	const engine = {
		getState: () => state,
		subscribe,
		monitor,
		cancel,
		context,
		registerDraggable(spec) {
			draggables.set(spec.id, spec);
			return () => {
				if (draggables.get(spec.id) !== spec) return;
				draggables.delete(spec.id);
				const active = drag;
				if (!active?.source.ids.includes(spec.id) || state.phase === "dropping" || committing) return;
				queueMicrotask(() => {
					if (drag !== active || draggables.has(spec.id) || state.phase === "dropping") return;
					if (state.phase === "pending") abort(active);
					else end(active, "source-removed", null, false);
				});
			};
		},
		registerDroppable(spec) {
			droppables.set(spec.id, spec);
			if (drag && state.phase === "dragging" && !committing) {
				drag.targets.delete(spec.id);
				const m = measure(spec, drag.source);
				if (m) drag.targets.set(spec.id, m);
				update(drag);
			}
			return () => {
				if (droppables.get(spec.id) !== spec) return;
				droppables.delete(spec.id);
				if (drag && state.phase === "dragging" && !committing && drag.targets.delete(spec.id)) update(drag);
			};
		},
		remeasure: () => context.remeasure(),
		registerVirtual(pin) {
			virtuals.set(pin.container, pin);
			return () => {
				if (virtuals.get(pin.container) === pin) virtuals.delete(pin.container);
			};
		},
		destroy() {
			cancel();
			for (const detach of detachers.splice(0)) detach();
			listeners.clear();
			monitors.clear();
		}
	};
	const pluginApi = {
		getState: () => state,
		subscribe,
		monitor,
		cancel
	};
	const detachers = [...(options.sensors ?? []).map((sensor) => sensor.attach(context)), ...(options.plugins ?? []).map((plugin) => plugin.setup(pluginApi))];
	return engine;
}
//#endregion
export { createDndEngine, operationForKeys };
