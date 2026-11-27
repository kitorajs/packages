import "./vocabulary.js";
import { HALF, NO_INSETS, insetRect, sameRect, subtract, translateRect } from "./geometry.js";
import { DEFAULT_MIN_SIZE, clampSize, constrainPosition, fitIntoArea, magnetLines, magnetize, resizeRect, restoreUnderPointer, snapRectToGrid } from "./constraints.js";
import { DEFAULT_SNAP_OPTIONS, findZone, resolveSnapTarget, zoneRect } from "./snap.js";
import { ALL_CAPABILITIES, NORMAL_STATE, canEnter, enterState, restoreState } from "./states.js";
import { paintOrder, raise, subtreeOf } from "./zorder.js";
import { cascadeRect, tileRects } from "./arrange.js";
import "./persist.js";
//#region src/core/manager.ts
/** A new window's size when the host names none. */
const DEFAULT_WINDOW_SIZE = {
	width: 480,
	height: 320
};
/**
* True when two snapshots of one window show the same thing. Every field is an
* immutable value or a reference the manager replaces on change, so identity
* suffices, except `frame`, which `frame()` recomputes on every build.
*/
function sameSnapshot(a, b) {
	return (a.frame === null || b.frame === null ? a.frame === b.frame : sameRect(a.frame, b.frame)) && SNAPSHOT_VALUE_FIELDS.every((k) => Object.is(a[k], b[k]));
}
/** Every `WindowSnapshot` field but `frame`; the manager test pins this list to the snapshot's keys, so a new field cannot be forgotten. */
const SNAPSHOT_VALUE_FIELDS = [
	"id",
	"key",
	"title",
	"rect",
	"state",
	"restoreStack",
	"zone",
	"tier",
	"owner",
	"collapsed",
	"hidden",
	"attention",
	"limits",
	"aspect",
	"capabilities",
	"persist",
	"focused",
	"z",
	"modal",
	"blockedBy",
	"data"
];
const NO_FLAGS = {
	collapsed: false,
	hidden: false,
	attention: false
};
function counterIds() {
	let n = 0;
	return () => `win-${++n}`;
}
/** Creates one manager for one desktop. */
function createWindowManager(options) {
	let bounds = options.bounds;
	let insets = options.insets ?? NO_INSETS;
	const keep = {
		keep: options.keep ?? "title",
		titleHeight: options.titleHeight ?? 32,
		minVisible: options.minVisible ?? 64
	};
	const snapOptions = {
		...DEFAULT_SNAP_OPTIONS,
		...options.snap
	};
	const defaultSize = options.defaultSize ?? DEFAULT_WINDOW_SIZE;
	const cascadeStep = options.cascadeStep ?? 32;
	const direction = options.direction ?? "ltr";
	const grid = options.grid ?? 0;
	const zBase = options.zBase ?? 0;
	const createId = options.createId ?? counterIds();
	const refit = keep.keep === "none" ? keep : {
		...keep,
		keep: "full"
	};
	const records = /* @__PURE__ */ new Map();
	let stack = [];
	let mru = [];
	let focused = null;
	let shownDesktop = null;
	let snapshot = null;
	const listeners = /* @__PURE__ */ new Set();
	const eventListeners = /* @__PURE__ */ new Set();
	let pending = [];
	const area = () => insetRect(bounds, insets);
	const zNodes = () => new Map([...records.values()].map((r) => [r.id, {
		id: r.id,
		owner: r.owner,
		tier: r.tier,
		modal: r.modal === "app"
	}]));
	/** The running keyboard mode with what `endMode(false)` restores. */
	let mode = null;
	/**
	* The window blocking `id` (invariant 6; decision code, break-verified): the
	* topmost shown app-modal window painted above `id` whose owned subtree does
	* not hold `id`; else a shown window-modal sheet owned by `id`.
	*/
	function blockerOf(id, shown) {
		if (![...records.values()].some((r) => r.modal !== "none")) return null;
		const nodes = zNodes();
		const painted = shown ?? order().filter(isShown);
		const at = painted.indexOf(id);
		for (let i = painted.length - 1; i > at; i--) {
			const m = painted[i];
			if (m === void 0 || records.get(m)?.modal !== "app") continue;
			if (!subtreeOf(m, stack, nodes).includes(id)) return m;
		}
		for (const r of records.values()) if (r.modal === "owner" && r.owner === id && isShown(r.id)) return r.id;
		return null;
	}
	/** Where focus asked for `id` lands: the end of its blocker chain (bounded, so a cycle cannot hang). */
	function unblocked(id) {
		let current = id;
		for (let i = 0; i <= records.size; i++) {
			const next = blockerOf(current);
			if (next === null) return current;
			current = next;
		}
		return current;
	}
	function emit(event) {
		pending.push(event);
	}
	/** Ends a change: drops the cached snapshot and notifies, once per public call. */
	function flush() {
		if (pending.length === 0) return;
		const events = pending;
		pending = [];
		snapshot = null;
		for (const event of events) for (const listener of eventListeners) listener(event);
		for (const listener of listeners) listener();
	}
	function isShown(id) {
		const r = records.get(id);
		return r !== void 0 && frame(r) !== null;
	}
	function frame(r) {
		if (r.flags.hidden || r.core.state === "minimized") return null;
		const collapse = (rect) => r.flags.collapsed ? {
			...rect,
			height: keep.titleHeight
		} : rect;
		switch (r.core.state) {
			case "normal": return collapse(r.rect);
			case "snapped": {
				const zone = r.zone === null ? null : findZone(snapOptions.zones, r.zone);
				return collapse(zone ? zoneRect(zone, area()) : r.rect);
			}
			case "maximized": return area();
			case "fullscreen": return bounds;
		}
	}
	function order() {
		return paintOrder(stack, zNodes());
	}
	/** The last snapshot per window, reused while nothing in it changed (invariant 5, W116). */
	let previous = /* @__PURE__ */ new Map();
	function build() {
		const painted = order().filter(isShown);
		const windows = [...records.values()].map((r) => {
			const index = painted.indexOf(r.id);
			const next = {
				id: r.id,
				key: r.key,
				title: r.title,
				rect: r.rect,
				frame: frame(r),
				state: r.core.state,
				restoreStack: r.core.restoreStack,
				zone: r.zone,
				tier: r.tier,
				owner: r.owner,
				...r.flags,
				limits: r.limits,
				aspect: r.aspect,
				capabilities: r.caps,
				persist: r.persist,
				focused: focused === r.id,
				z: index < 0 ? null : zBase + index,
				modal: r.modal,
				blockedBy: blockerOf(r.id, painted),
				data: r.data
			};
			const before = previous.get(r.id);
			return before && sameSnapshot(before, next) ? before : next;
		});
		previous = new Map(windows.map((w) => [w.id, w]));
		return {
			windows,
			order: order(),
			mru: [...mru],
			focused,
			bounds,
			workArea: area(),
			mode: mode ? {
				id: mode.id,
				kind: mode.kind
			} : null
		};
	}
	function writeRect(r, rect) {
		if (sameRect(r.rect, rect)) return;
		r.rect = rect;
		emit({
			type: "rect",
			id: r.id
		});
	}
	function setCore(r, core) {
		const from = r.core.state;
		r.core = core;
		if (from !== core.state) emit({
			type: "state",
			id: r.id,
			from,
			to: core.state
		});
	}
	function allowed(r, to) {
		return r.guards.every((g) => g.beforeState?.(to, r.core.state) ?? true);
	}
	/** The visible window most recently used, other than `except`, for focus to fall back to. */
	function nextFocus(except) {
		return mru.find((id) => !except.has(id) && isShown(id)) ?? null;
	}
	function setFocus(id, doRaise) {
		if (mode && mode.id !== id) finishMode(true);
		if (id !== null && doRaise) {
			const raised = raise(stack, id, zNodes());
			if (raised.some((x, i) => x !== stack[i])) {
				stack = raised;
				emit({
					type: "order",
					id: null
				});
			}
		}
		if (id !== null) mru = [id, ...mru.filter((x) => x !== id)];
		if (focused === id) return;
		focused = id;
		const r = id === null ? void 0 : records.get(id);
		if (r?.flags.attention) {
			r.flags = {
				...r.flags,
				attention: false
			};
			emit({
				type: "flags",
				id: r.id
			});
		}
		emit({
			type: "focus",
			id
		});
	}
	/** Moves focus off `ids` when it is on one of them. */
	function refocusAway(ids) {
		if (focused !== null && ids.has(focused)) setFocus(nextFocus(ids), false);
	}
	function enter(r, target, zone) {
		if (!canEnter(r.core.state, target, r.caps)) return false;
		if (target === "snapped" && (zone === null || !findZone(snapOptions.zones, zone))) return false;
		if (target === "snapped" && r.core.state === "snapped" && r.zone === zone) return false;
		if (!allowed(r, target)) return false;
		const rezoned = target === "snapped" && r.core.state === "snapped";
		if (target === "snapped") r.zone = zone;
		if (target === "maximized" || target === "fullscreen") r.flags = {
			...r.flags,
			collapsed: false
		};
		setCore(r, enterState(r.core, target));
		if (rezoned) emit({
			type: "rect",
			id: r.id
		});
		return true;
	}
	function minimizeRecord(r) {
		if (!enter(r, "minimized", null)) return false;
		for (const childId of subtreeOf(r.id, stack, zNodes())) {
			const child = records.get(childId);
			if (!child || child === r || child.core.state === "minimized") continue;
			if (canEnter(child.core.state, "minimized", ALL_CAPABILITIES)) {
				setCore(child, enterState(child.core, "minimized"));
				child.minimizedWithOwner = true;
			}
		}
		refocusAway(new Set(subtreeOf(r.id, stack, zNodes())));
		return true;
	}
	function restoreRecord(r) {
		const next = restoreState(r.core);
		if (next === null || !allowed(r, next.state)) return false;
		const wasMinimized = r.core.state === "minimized";
		setCore(r, next);
		if (wasMinimized) for (const childId of subtreeOf(r.id, stack, zNodes())) {
			const child = records.get(childId);
			if (!child || child === r || !child.minimizedWithOwner) continue;
			child.minimizedWithOwner = false;
			const restored = restoreState(child.core);
			if (restored) setCore(child, restored);
		}
		return true;
	}
	/** Makes `r` a normal window at `rect` (constrained): the end of every move, resize, cascade and tile. */
	function setNormal(r, rect) {
		if (r.core.state !== "normal" && !allowed(r, "normal")) return false;
		writeRect(r, rect);
		setCore(r, NORMAL_STATE);
		return true;
	}
	/**
	* A move released over a snap target: the normal rect becomes where the
	* window was dragged (so un-snapping later restores that size, W41), then the
	* window enters the target state straight from normal — one state event.
	*/
	function dropOnTarget(r, normal, target) {
		const state = target.kind === "maximize" ? "maximized" : "snapped";
		if (!canEnter("normal", state, r.caps) || !allowed(r, state)) return false;
		writeRect(r, normal);
		r.zone = target.kind === "zone" ? target.zone : r.zone;
		if (state === "maximized") r.flags = {
			...r.flags,
			collapsed: false
		};
		setCore(r, enterState(NORMAL_STATE, state));
		return true;
	}
	function constrain(rect, r) {
		const size = clampSize(rect, r.limits);
		return constrainPosition({
			...rect,
			...size
		}, area(), keep);
	}
	function otherFrames(id) {
		return [...records.values()].flatMap((r) => {
			const f = r.id === id ? null : frame(r);
			return f ? [f] : [];
		});
	}
	function placeNew(spec, limits) {
		const size = clampSize({
			width: spec.rect?.width ?? defaultSize.width,
			height: spec.rect?.height ?? defaultSize.height
		}, limits);
		const owner = spec.owner ? records.get(spec.owner) : void 0;
		const ownerFrame = owner ? frame(owner) : null;
		const fallback = ownerFrame ? {
			left: ownerFrame.left + (ownerFrame.width - size.width) * HALF,
			top: ownerFrame.top + (ownerFrame.height - size.height) * HALF
		} : cascadeRect(records.size, size, area(), cascadeStep, direction);
		const rect = {
			left: spec.rect?.left ?? fallback.left,
			top: spec.rect?.top ?? fallback.top,
			...size
		};
		return fitIntoArea(rect, area(), limits, keep);
	}
	function finishMode(commit) {
		const m = mode;
		if (!m) return false;
		mode = null;
		const r = records.get(m.id);
		if (r && !commit) {
			writeRect(r, m.rect);
			r.zone = m.zone;
			setCore(r, m.core);
		}
		emit({
			type: "mode",
			id: m.id,
			kind: m.kind,
			phase: commit ? "commit" : "cancel"
		});
		return true;
	}
	function moveRecordBy(r, delta) {
		const f = frame(r);
		if (!f || !r.caps.movable || r.core.state === "maximized" || r.core.state === "fullscreen" || blockerOf(r.id) !== null) return false;
		const moved = {
			...translateRect(f, delta),
			height: r.flags.collapsed ? r.rect.height : f.height
		};
		return setNormal(r, constrainPosition(moved, area(), keep));
	}
	function resizeRecordBy(r, edge, delta) {
		const f = frame(r);
		if (!f || !r.caps.resizable || r.flags.collapsed || r.core.state === "maximized" || r.core.state === "fullscreen" || blockerOf(r.id) !== null) return false;
		return setNormal(r, resizeRect(f, edge, delta, {
			limits: r.limits,
			aspect: r.aspect,
			fromCenter: false,
			area: keep.keep === "none" ? null : area(),
			grid,
			gridOrigin: {
				x: area().left,
				y: area().top
			}
		}));
	}
	function act(id, run) {
		const r = records.get(id);
		const done = r ? run(r) : false;
		flush();
		return done;
	}
	const closing = /* @__PURE__ */ new Map();
	async function askClose(ids) {
		for (const id of ids) for (const guard of records.get(id)?.guards ?? []) if (guard.beforeClose && !await guard.beforeClose()) return false;
		return true;
	}
	const manager = {
		open(spec) {
			const existing = [...records.values()].find((r) => spec.id !== void 0 && r.id === spec.id || spec.key !== void 0 && spec.key !== null && r.key === spec.key);
			if (existing) {
				if (existing.core.state === "minimized") restoreRecord(existing);
				if (existing.flags.hidden) existing.flags = {
					...existing.flags,
					hidden: false
				};
				setFocus(existing.id, true);
				flush();
				return existing.id;
			}
			const limits = {
				min: spec.minSize ?? DEFAULT_MIN_SIZE,
				max: spec.maxSize ?? null
			};
			const owner = spec.owner !== void 0 && spec.owner !== null && records.has(spec.owner) ? spec.owner : null;
			const modality = spec.modal === "owner" && owner === null ? "app" : spec.modal ?? "none";
			const r = {
				id: spec.id ?? createId(),
				key: spec.key ?? null,
				title: spec.title,
				rect: placeNew(spec, limits),
				core: NORMAL_STATE,
				zone: null,
				tier: spec.tier ?? "normal",
				owner,
				flags: NO_FLAGS,
				limits,
				aspect: spec.aspect ?? null,
				caps: {
					...ALL_CAPABILITIES,
					...modality === "none" ? {} : { minimizable: false },
					...spec.capabilities
				},
				persist: spec.persist ?? true,
				modal: modality,
				data: spec.data,
				guards: [],
				minimizedWithOwner: false
			};
			records.set(r.id, r);
			stack = [...stack, r.id];
			mru = [...mru, r.id];
			emit({
				type: "open",
				id: r.id
			});
			const initial = spec.state ?? "normal";
			if (initial !== "normal") enter(r, initial, spec.zone ?? null);
			if (spec.focus ?? true) setFocus(unblocked(r.id), true);
			emit({
				type: "order",
				id: null
			});
			flush();
			return r.id;
		},
		close(id, closeOptions) {
			const inFlight = closing.get(id);
			if (inFlight && !closeOptions?.force) return inFlight;
			if (!records.has(id)) return Promise.resolve(false);
			const ids = subtreeOf(id, stack, zNodes()).toReversed();
			const remove = () => {
				const gone = new Set(ids.filter((x) => records.has(x)));
				if (gone.size === 0) return false;
				for (const x of gone) records.delete(x);
				if (mode && gone.has(mode.id)) finishMode(true);
				stack = stack.filter((x) => !gone.has(x));
				mru = mru.filter((x) => !gone.has(x));
				if (shownDesktop) shownDesktop = shownDesktop.filter((x) => !gone.has(x));
				if (focused !== null && gone.has(focused)) setFocus(nextFocus(gone), false);
				for (const x of gone) emit({
					type: "close",
					id: x
				});
				emit({
					type: "order",
					id: null
				});
				flush();
				return true;
			};
			if (closeOptions?.force) return Promise.resolve(remove());
			const attempt = askClose(ids).then((ok) => {
				closing.delete(id);
				return ok && remove();
			});
			closing.set(id, attempt);
			return attempt;
		},
		addGuard(id, guard) {
			const r = records.get(id);
			if (!r) return () => {};
			r.guards = [...r.guards, guard];
			return () => {
				r.guards = r.guards.filter((g) => g !== guard);
			};
		},
		get(id) {
			return manager.getSnapshot().windows.find((w) => w.id === id) ?? null;
		},
		getSnapshot() {
			snapshot ??= build();
			return snapshot;
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		onEvent(listener) {
			eventListeners.add(listener);
			return () => eventListeners.delete(listener);
		},
		focus(id, focusOptions) {
			return act(id, (r) => {
				if (r.core.state === "minimized") restoreRecord(r);
				if (r.flags.hidden) return false;
				const to = unblocked(r.id);
				const target = records.get(to);
				if (target?.core.state === "minimized") restoreRecord(target);
				setFocus(to, focusOptions?.raise ?? true);
				return to === r.id;
			});
		},
		minimize: (id) => act(id, minimizeRecord),
		maximize: (id) => act(id, (r) => enter(r, "maximized", null)),
		fullscreen: (id) => act(id, (r) => enter(r, "fullscreen", null)),
		snap: (id, zone) => act(id, (r) => enter(r, "snapped", zone)),
		restore: (id) => act(id, restoreRecord),
		toggleMaximize: (id) => act(id, (r) => r.core.state === "maximized" ? restoreRecord(r) : enter(r, "maximized", null)),
		setRect(id, rect) {
			return act(id, (r) => r.caps.movable && setNormal(r, constrain(rect, r)));
		},
		moveBy: (id, delta) => act(id, (r) => moveRecordBy(r, delta)),
		resizeBy: (id, edge, delta) => act(id, (r) => resizeRecordBy(r, edge, delta)),
		startMode(id, kind) {
			return act(id, (r) => {
				const f = frame(r);
				const able = kind === "move" ? r.caps.movable : r.caps.resizable && !r.flags.collapsed;
				if (!f || !able || r.core.state === "maximized" || r.core.state === "fullscreen" || blockerOf(r.id) !== null) return false;
				if (mode) finishMode(true);
				setFocus(r.id, true);
				mode = {
					id: r.id,
					kind,
					rect: r.rect,
					core: r.core,
					zone: r.zone
				};
				emit({
					type: "mode",
					id: r.id,
					kind,
					phase: "start"
				});
				return true;
			});
		},
		stepMode(delta) {
			const m = mode;
			if (!m) return false;
			return act(m.id, (r) => m.kind === "move" ? moveRecordBy(r, delta) : resizeRecordBy(r, "se", delta));
		},
		endMode(commit) {
			const done = finishMode(commit);
			flush();
			return done;
		},
		setFlags(id, flags) {
			return act(id, (r) => {
				const next = {
					...r.flags,
					...flags
				};
				if (next.collapsed && (r.core.state === "maximized" || r.core.state === "fullscreen")) next.collapsed = false;
				if (next.collapsed === r.flags.collapsed && next.hidden === r.flags.hidden && next.attention === r.flags.attention) return false;
				r.flags = next;
				emit({
					type: "flags",
					id: r.id
				});
				if (next.hidden) refocusAway(/* @__PURE__ */ new Set([r.id]));
				return true;
			});
		},
		setTier(id, tier) {
			return act(id, (r) => {
				if (r.tier === tier) return false;
				r.tier = tier;
				emit({
					type: "order",
					id: null
				});
				return true;
			});
		},
		setTitle(id, title) {
			return act(id, (r) => {
				if (r.title === title) return false;
				r.title = title;
				emit({
					type: "flags",
					id: r.id
				});
				return true;
			});
		},
		setBounds(next, nextInsets) {
			bounds = next;
			insets = nextInsets ?? insets;
			for (const r of records.values()) writeRect(r, fitIntoArea(r.rect, area(), r.limits, refit));
			emit({
				type: "order",
				id: null
			});
			flush();
		},
		workArea: area,
		frameOf: (id) => {
			const r = records.get(id);
			return r ? frame(r) : null;
		},
		zIndex: (id) => manager.get(id)?.z ?? null,
		cascade() {
			const shown = order().flatMap((id) => {
				const r = records.get(id);
				return r && frame(r) ? [r] : [];
			});
			for (const [index, r] of shown.entries()) setNormal(r, fitIntoArea(cascadeRect(index, clampSize(defaultSize, r.limits), area(), cascadeStep, direction), area(), r.limits, keep));
			flush();
		},
		tile(mode) {
			const shown = order().flatMap((id) => {
				const r = records.get(id);
				return r && frame(r) && r.caps.resizable ? [r] : [];
			});
			const rects = tileRects(shown.length, area(), mode);
			for (const [index, r] of shown.entries()) {
				const rect = rects[index];
				if (rect) setNormal(r, constrain(rect, r));
			}
			flush();
		},
		showDesktop() {
			const shown = [...records.values()].filter((r) => frame(r) !== null && r.caps.minimizable);
			if (shown.length > 0) {
				shownDesktop = shown.filter((r) => enter(r, "minimized", null)).map((r) => r.id);
				refocusAway(new Set(shownDesktop));
			} else if (shownDesktop) {
				for (const id of shownDesktop) {
					const r = records.get(id);
					if (r?.core.state === "minimized") restoreRecord(r);
				}
				const top = mru.find((id) => shownDesktop?.includes(id)) ?? null;
				shownDesktop = null;
				setFocus(top, false);
			}
			flush();
		},
		cycleTarget(direction, from) {
			const list = mru.filter((id) => records.get(id)?.flags.hidden === false);
			if (list.length === 0) return null;
			const start = list.indexOf(from ?? focused ?? "");
			if (start < 0) return list[0] ?? null;
			return list[(start + direction + list.length) % list.length] ?? null;
		},
		beginMove(id, pointer) {
			const r = records.get(id);
			const start = r ? frame(r) : null;
			if (!r || !start || !r.caps.movable || r.core.state === "fullscreen" || blockerOf(id) !== null) return null;
			let base = start;
			let detached = r.core.state === "normal";
			let last = null;
			let done = false;
			return {
				id,
				update(p, o) {
					if (!detached && (p.x !== pointer.x || p.y !== pointer.y)) {
						base = restoreUnderPointer(start, {
							width: r.rect.width,
							height: r.flags.collapsed ? keep.titleHeight : r.rect.height
						}, pointer);
						detached = true;
					}
					const raw = subtract(p, pointer);
					const delta = o?.transform ? o.transform(raw) : raw;
					let rect = translateRect(base, delta);
					if (grid > 0) rect = snapRectToGrid(rect, grid, {
						x: area().left,
						y: area().top
					});
					if (o?.magnet !== false && snapOptions.magnet > 0) rect = magnetize(rect, magnetLines(rect, area(), otherFrames(id), snapOptions.magnet), snapOptions.magnet);
					rect = constrainPosition(rect, area(), keep);
					const target = o?.snap !== false && r.caps.resizable ? resolveSnapTarget(p, area(), snapOptions) : null;
					const zone = target?.kind === "zone" ? findZone(snapOptions.zones, target.zone) : null;
					const targetRect = target === null ? null : zone ? zoneRect(zone, area()) : target.kind === "maximize" ? area() : null;
					last = {
						rect,
						target: targetRect ? target : null,
						targetRect
					};
					return last;
				},
				commit() {
					const preview = last;
					if (done || !preview || !records.has(id)) return false;
					done = true;
					const normal = {
						...preview.rect,
						height: r.rect.height
					};
					const ok = preview.target === null ? setNormal(r, normal) : dropOnTarget(r, normal, preview.target);
					flush();
					return ok;
				},
				cancel() {
					done = true;
				}
			};
		},
		beginResize(id, edge, pointer) {
			const r = records.get(id);
			const start = r ? frame(r) : null;
			if (!r || !start || !r.caps.resizable || r.flags.collapsed || r.core.state === "maximized" || r.core.state === "fullscreen" || blockerOf(id) !== null) return null;
			let last = null;
			let done = false;
			return {
				id,
				edge,
				update(p, o) {
					last = resizeRect(start, edge, subtract(p, pointer), {
						limits: r.limits,
						aspect: r.aspect,
						fromCenter: o?.fromCenter ?? false,
						area: keep.keep === "none" ? null : area(),
						grid,
						gridOrigin: {
							x: area().left,
							y: area().top
						}
					});
					return last;
				},
				commit() {
					if (done || !last || !records.has(id)) return false;
					done = true;
					const ok = setNormal(r, last);
					flush();
					return ok;
				},
				cancel() {
					done = true;
				}
			};
		},
		serialize() {
			const kept = [...records.values()].filter((r) => r.persist);
			const ids = new Set(kept.map((r) => r.id));
			return {
				version: 1,
				windows: kept.map((r) => ({
					id: r.id,
					key: r.key,
					rect: r.rect,
					state: r.core.state,
					restoreStack: r.core.restoreStack,
					zone: r.zone,
					tier: r.tier,
					collapsed: r.flags.collapsed,
					hidden: r.flags.hidden
				})),
				stack: stack.filter((id) => ids.has(id)),
				mru: mru.filter((id) => ids.has(id)),
				focused: focused !== null && ids.has(focused) ? focused : null
			};
		},
		applyLayout(layout) {
			const idFor = /* @__PURE__ */ new Map();
			const applied = [];
			const dropped = [];
			for (const saved of layout.windows) {
				const r = [...records.values()].find((x) => saved.key !== null && x.key === saved.key || x.id === saved.id);
				if (!r || !r.persist || applied.includes(r.id)) {
					dropped.push(saved.id);
					continue;
				}
				idFor.set(saved.id, r.id);
				applied.push(r.id);
				writeRect(r, fitIntoArea(saved.rect, area(), r.limits, refit));
				r.tier = saved.tier;
				const zoneOk = saved.zone !== null && findZone(snapOptions.zones, saved.zone) !== null;
				r.zone = zoneOk ? saved.zone : null;
				const states = [...saved.restoreStack, saved.state];
				setCore(r, states.every((s) => s === "normal" || canEnter("normal", s, r.caps)) && (zoneOk || !states.includes("snapped")) ? {
					state: saved.state,
					restoreStack: saved.restoreStack.filter((s) => s !== "normal")
				} : NORMAL_STATE);
				const flags = {
					...r.flags,
					collapsed: saved.collapsed,
					hidden: saved.hidden
				};
				if (flags.collapsed !== r.flags.collapsed || flags.hidden !== r.flags.hidden) {
					r.flags = flags;
					emit({
						type: "flags",
						id: r.id
					});
				}
			}
			const mapped = (ids) => ids.flatMap((id) => {
				const current = idFor.get(id);
				return current === void 0 ? [] : [current];
			});
			const savedStack = mapped(layout.stack);
			stack = [...stack.filter((id) => !savedStack.includes(id)), ...savedStack];
			const savedMru = mapped(layout.mru);
			mru = [...savedMru, ...mru.filter((id) => !savedMru.includes(id))];
			const savedFocus = layout.focused === null ? void 0 : idFor.get(layout.focused);
			if (savedFocus !== void 0 && isShown(savedFocus)) setFocus(savedFocus, false);
			emit({
				type: "order",
				id: null
			});
			flush();
			return {
				applied,
				dropped
			};
		}
	};
	return manager;
}
//#endregion
export { DEFAULT_WINDOW_SIZE, SNAPSHOT_VALUE_FIELDS, createWindowManager };
