import { createDndEngine } from "../core/engine.js";
import { DRAGGABLE_ATTR, DROPPABLE_ATTR, OWNER_ATTR, hasDom } from "./env.js";
import { OVER_ATTR, SOURCE_STATE_ATTR, ensureBaseStyle } from "./styles.js";
import { createMeasurer } from "./measure.js";
import { createAutoScroller } from "./autoscroll.js";
import { keyboardSensor } from "./keyboard-sensor.js";
import { animationFrame, pointerSensor } from "./pointer-sensor.js";
//#region src/dom/dom-dnd.ts
/** touch-action for a draggable (D139): with a long-press, the page still pans until the drag starts; an immediate touch drag takes the gesture. */
function touchActionFor(touchActivation) {
	return touchActivation === "delay" ? "manipulation" : "none";
}
/** Pointer kinds: the drags whose targets are found by where the pointer is, so far-away targets can wait (D101). */
const LAZY_KINDS = [
	"mouse",
	"touch",
	"pen"
];
function isPointerKind(kind) {
	return kind !== void 0 && LAZY_KINDS.includes(kind);
}
/** The engine wired to the DOM; see the file header. */
function createDomDnd(options = {}) {
	const { sensors, autoScroll, lazyMeasure, schedule: scheduleOption, frameNow, ...engineOptions } = options;
	const schedule = scheduleOption ?? animationFrame;
	const now = frameNow ?? (() => performance.now());
	const sources = /* @__PURE__ */ new Map();
	const sourceSpecs = /* @__PURE__ */ new Map();
	const targets = /* @__PURE__ */ new Map();
	/** `itemsIn` per container, rebuilt only after a draggable of it registers or unregisters: a 10 000-item list is sorted once, not on every announcement or layout read. */
	const itemsCache = /* @__PURE__ */ new Map();
	const targetByElement = /* @__PURE__ */ new Map();
	const decorators = /* @__PURE__ */ new Set();
	/** Cleanups per (element, decorator) pair, run on unregister or when the decorator is removed. */
	const decorated = /* @__PURE__ */ new Map();
	const decorate = (id, el, fn) => {
		const undo = fn(id, el);
		if (!undo) return;
		const per = decorated.get(el) ?? /* @__PURE__ */ new Map();
		per.set(fn, undo);
		decorated.set(el, per);
	};
	const undecorate = (el, fn) => {
		const per = decorated.get(el);
		if (!per) return;
		for (const [d, undo] of per) {
			if (fn && d !== fn) continue;
			undo();
			per.delete(d);
		}
		if (per.size === 0) decorated.delete(el);
	};
	let engineRef = null;
	const measurer = createMeasurer({
		lazy: lazyMeasure,
		onStale(el) {
			const engine = engineRef;
			if (!engine) return;
			const id = targetByElement.get(el);
			const target = id === void 0 ? void 0 : targets.get(id);
			if (target) engine.registerDroppable(target.spec);
			else engine.remeasure();
		}
	});
	const engine = createDndEngine({
		...engineOptions,
		sensors: sensors ?? (hasDom() ? [pointerSensor({ schedule }), keyboardSensor()] : [])
	});
	engineRef = engine;
	const scroller = autoScroll === false || !hasDom() ? null : createAutoScroller({
		pointer() {
			const s = engine.getState();
			return s.source?.kind === "keyboard" ? null : s.pointer;
		},
		related() {
			const s = engine.getState();
			const out = [];
			const src = s.source ? sources.get(s.source.id) : void 0;
			if (src) out.push(src);
			const over = s.over ? targets.get(s.over.id)?.el : void 0;
			if (over) out.push(over);
			return out;
		},
		targets() {
			const out = [];
			for (const t of targets.values()) if (!t.spec.disabled) out.push(t.el);
			return out;
		}
	}, autoScroll);
	let phase = engine.getState().phase;
	let cancelFrame = null;
	let scrolled = false;
	/** A source or target was added or removed mid-drag: the layout around it may have moved (D49, D151). */
	let layoutChanged = false;
	const noteLayoutChange = () => {
		if (engine.getState().phase === "dragging") layoutChanged = true;
	};
	let marked = {
		source: null,
		over: null
	};
	const onScroll = () => {
		scrolled = true;
	};
	const frame = () => {
		cancelFrame = null;
		if (engine.getState().phase !== "dragging") return;
		const moved = scroller?.frame(now()) ?? false;
		if (layoutChanged) {
			layoutChanged = false;
			measurer.invalidate();
			engine.remeasure();
		} else if (moved || scrolled) {
			scrolled = false;
			engine.remeasure();
		}
		cancelFrame = schedule(frame);
	};
	const mark = () => {
		const s = engine.getState();
		const source = s.source ? sources.get(s.source.id) ?? null : null;
		const over = s.over ? targets.get(s.over.id)?.el ?? null : null;
		if (marked.source && marked.source !== source) marked.source.removeAttribute(SOURCE_STATE_ATTR);
		if (marked.over && marked.over !== over) marked.over.removeAttribute(OVER_ATTR);
		if (source && s.phase !== "idle") source.setAttribute(SOURCE_STATE_ATTR, s.phase);
		if (over && s.over) over.setAttribute(OVER_ATTR, s.over.position);
		marked = {
			source: s.phase === "idle" ? null : source,
			over
		};
	};
	const onState = () => {
		const next = engine.getState().phase;
		if (next !== phase) {
			if (phase === "idle") measurer.begin({ lazy: isPointerKind(engine.getState().source?.kind) });
			if (next === "dragging") {
				scroller?.reset();
				if (hasDom()) document.addEventListener("scroll", onScroll, {
					capture: true,
					passive: true
				});
				if (!cancelFrame) cancelFrame = schedule(frame);
			}
			if (next === "idle") {
				cancelFrame?.();
				cancelFrame = null;
				if (hasDom()) document.removeEventListener("scroll", onScroll, true);
				measurer.end();
			}
			phase = next;
		}
		mark();
	};
	const unsubscribe = engine.subscribe(onState);
	return {
		engine,
		draggable(el, spec) {
			ensureBaseStyle();
			el.setAttribute(DRAGGABLE_ATTR, spec.id);
			el.setAttribute(OWNER_ATTR, engine.context.engineId);
			if (el instanceof HTMLElement || el instanceof SVGElement) el.style.touchAction = touchActionFor(engine.context.activationFor("touch").kind);
			sources.set(spec.id, el);
			itemsCache.delete(sourceSpecs.get(spec.id)?.container ?? spec.container);
			itemsCache.delete(spec.container);
			sourceSpecs.set(spec.id, spec);
			const unwatch = measurer.watch(el);
			const unregister = engine.registerDraggable({
				...spec,
				getRect: () => measurer.rectOf(el)
			});
			noteLayoutChange();
			undecorate(el);
			for (const fn of decorators) decorate(spec.id, el, fn);
			return () => {
				noteLayoutChange();
				unregister();
				undecorate(el);
				unwatch();
				if (sources.get(spec.id) === el) {
					sources.delete(spec.id);
					sourceSpecs.delete(spec.id);
					itemsCache.delete(spec.container);
				}
				el.removeAttribute(DRAGGABLE_ATTR);
				if (!el.hasAttribute("data-dnd-droppable")) el.removeAttribute(OWNER_ATTR);
				el.removeAttribute(SOURCE_STATE_ATTR);
			};
		},
		droppable(el, spec) {
			el.setAttribute(DROPPABLE_ATTR, spec.id);
			el.setAttribute(OWNER_ATTR, engine.context.engineId);
			const full = {
				...spec,
				getRect: () => measurer.rectOf(el)
			};
			targets.set(spec.id, {
				el,
				spec: full
			});
			targetByElement.set(el, spec.id);
			const unwatch = measurer.watch(el);
			const unregister = engine.registerDroppable(full);
			noteLayoutChange();
			return () => {
				noteLayoutChange();
				unregister();
				unwatch();
				if (targets.get(spec.id)?.el === el) targets.delete(spec.id);
				targetByElement.delete(el);
				el.removeAttribute(DROPPABLE_ATTR);
				if (!el.hasAttribute("data-dnd-draggable")) el.removeAttribute(OWNER_ATTR);
				el.removeAttribute(OVER_ATTR);
			};
		},
		sourceScale() {
			const id = engine.getState().source?.id;
			const el = id === void 0 ? void 0 : sources.get(id);
			return el ? measurer.scaleFor(el) : 1;
		},
		elementOf: (id) => sources.get(id),
		targetOf: (id) => targets.get(id),
		itemsIn(container) {
			const cached = itemsCache.get(container);
			if (cached) return cached;
			const out = [];
			for (const [id, spec] of sourceSpecs) {
				const el = sources.get(id);
				if (el && spec.container === container) out.push({
					id,
					el,
					index: spec.index
				});
			}
			const sorted = out.toSorted((a, b) => a.index - b.index);
			itemsCache.set(container, sorted);
			return sorted;
		},
		droppables: () => [...targets].map(([id, t]) => ({
			id,
			el: t.el,
			spec: t.spec
		})),
		draggables: () => [...sources].map(([id, el]) => ({
			id,
			el,
			container: sourceSpecs.get(id)?.container ?? ""
		})),
		onDraggable(fn) {
			decorators.add(fn);
			for (const [id, el] of sources) decorate(id, el, fn);
			return () => {
				decorators.delete(fn);
				for (const el of decorated.keys()) undecorate(el, fn);
			};
		},
		rectOf: (el) => measurer.rectOf(el),
		measureReads: () => measurer.reads,
		destroy() {
			engine.destroy();
			unsubscribe();
			cancelFrame?.();
			if (hasDom()) document.removeEventListener("scroll", onScroll, true);
			measurer.destroy();
			marked.source?.removeAttribute(SOURCE_STATE_ATTR);
			marked.over?.removeAttribute(OVER_ATTR);
			for (const el of decorated.keys()) undecorate(el);
			decorators.clear();
		}
	};
}
//#endregion
export { createDomDnd, touchActionFor };
