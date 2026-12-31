import { LANDED_ATTR, PLACEHOLDER_ATTR, PLACEHOLDER_AWAY, SHIFTING_ATTR, ensurePresentationStyle } from "./styles.js";
import { localOffset, toRect } from "./measure.js";
import { animationFrame } from "./pointer-sensor.js";
import { motionAllowed, motionTiming } from "./motion.js";
import { playFlip } from "./flip.js";
import { insertOffsets, insertionSlot, isWrapping, projectedIndex, removeOffsets, shiftOffsets, slotOffsets, swapOffsets } from "./shift.js";
import { createPreview } from "./preview.js";
import { createDropIndicator } from "./indicator.js";
//#region src/dom/present.ts
/** How the drop slot is shown: siblings make room, a line on the target, or nothing. */
const INDICATOR_KINDS = [
	"gap",
	"line",
	"none"
];
/** How long the landing highlight stays (D74), in ms; the CSS animation reads `--dnd-flash-duration` and should match. */
const FLASH_MS = 700;
/** The ids of `items` with `id` moved to index `to` (the slot model's reorder). */
function reordered(items, id, to) {
	const ids = items.map((i) => i.id).filter((x) => x !== id);
	ids.splice(to, 0, id);
	return ids;
}
/** A placeholder id for the foreign item entering a grid: never a real id, so it gets no offset. */
const INCOMING = "\0incoming";
function isStyled(el) {
	return el instanceof HTMLElement || el instanceof SVGElement;
}
/** Sets or clears `translate`, dropping an emptied `style` attribute so the host markup is unchanged (D78). */
function setTranslate(el, offset) {
	if (!isStyled(el)) return;
	el.style.translate = offset && (offset.x !== 0 || offset.y !== 0) ? `${offset.x}px ${offset.y}px` : "";
	if (el.getAttribute("style") === "") el.removeAttribute("style");
}
/** A list's axis and direction, from an item target's spec; a container target (or none) is a vertical left-to-right box. */
function geometryOf(spec) {
	return spec?.kind === "item" ? {
		axis: spec.axis ?? "y",
		direction: spec.direction ?? "ltr"
	} : {
		axis: "y",
		direction: "ltr"
	};
}
/** Presents drags on `dnd`; see the file header. Returns the handle whose `destroy` detaches it. */
function attachPresentation(dnd, options = {}) {
	const feedback = options.feedback ?? "clone";
	const indicatorKind = options.indicator ?? "gap";
	const schedule = options.schedule ?? animationFrame;
	ensurePresentationStyle();
	let session = null;
	let indicator = null;
	let settling = null;
	let lastSettle = Promise.resolve();
	const flashTimers = /* @__PURE__ */ new Set();
	/** How far the preview sits from where it was grabbed: `previewOffset` plus the press point in the source's box (the transform alone keeps that grab point under the pointer). */
	const previewShift = (state, origin) => {
		const wanted = options.previewOffset;
		if (wanted === void 0 || state.origin === null || state.source?.kind === "keyboard") return {
			x: 0,
			y: 0
		};
		const at = typeof wanted === "function" ? wanted(origin) : wanted;
		return {
			x: at.x + state.origin.x - origin.left,
			y: at.y + state.origin.y - origin.top
		};
	};
	const start = (state) => {
		settling?.finish();
		const source = state.source;
		const el = source ? dnd.elementOf(source.id) : void 0;
		if (!source || !el) return;
		const origin = dnd.rectOf(el) ?? toRect(el.getBoundingClientRect());
		const active = el.ownerDocument.activeElement;
		const scale = dnd.sourceScale();
		let preview = null;
		if (feedback === "clone") {
			preview = createPreview(el, origin, options.renderPreview ? {
				kind: "custom",
				render: options.renderPreview,
				source
			} : { kind: "clone" }, {
				scale,
				topLayer: options.topLayer
			});
			el.setAttribute(PLACEHOLDER_ATTR, feedback);
		}
		session = {
			source,
			el,
			hadFocus: active !== null && el.contains(active),
			preview,
			lists: /* @__PURE__ */ new Map(),
			drawn: /* @__PURE__ */ new Map(),
			marked: /* @__PURE__ */ new Set(),
			missing: null,
			rect: {
				width: origin.width,
				height: origin.height
			},
			scale,
			shift: previewShift(state, origin)
		};
		if (gaps) listOf(session, source.container);
		update(state);
	};
	const gaps = indicatorKind === "gap" && feedback !== "none";
	/**
	* The layout of `container` for this drag, read on first touch: the items
	* the measurer has a rect for (near the viewport; far ones stay put, they
	* are not on screen). `target` re-reads a known layout once when it lacks
	* that item (auto-scroll brought it near since).
	*/
	const listOf = (s, container, target = null) => {
		const known = s.lists.get(container);
		if (known && (target === null || target === s.missing || known.items.some((i) => i.id === target))) return known;
		const items = [];
		for (const item of dnd.itemsIn(container)) {
			const rect = dnd.rectOf(item.el);
			if (rect) items.push({
				id: item.id,
				el: item.el,
				rect
			});
		}
		if (target !== null && !items.some((i) => i.id === target)) s.missing = target;
		const first = items[0];
		const layout = {
			items,
			axis: geometryOf(first ? dnd.targetOf(first.id)?.spec : void 0).axis,
			wrap: isWrapping(items)
		};
		s.lists.set(container, layout);
		return layout;
	};
	/** The offsets that show `op` (see the file header); empty when it moves nobody. */
	const frameFor = (s, op) => {
		const none = {
			offsets: /* @__PURE__ */ new Map(),
			away: false
		};
		if (!op || op.to.position === "inside") return none;
		const home = listOf(s, s.source.container, op.to.container === s.source.container ? op.to.target : null);
		const from = home.items.findIndex((i) => i.id === s.source.id);
		const self = home.items[from];
		if (op.strategy === "swap") {
			const target = listOf(s, op.to.container, op.to.target).items.find((i) => i.id === op.to.target);
			return self && target ? {
				offsets: swapOffsets(self, target),
				away: false
			} : none;
		}
		const copying = op.operation !== "move";
		if (op.to.container === s.source.container && !copying) {
			const to = projectedIndex(home.items, s.source.id, op);
			if (to === null) return none;
			return {
				offsets: home.wrap ? slotOffsets(home.items, reordered(home.items, s.source.id, to)) : shiftOffsets(home.items, from, to, home.axis),
				away: false
			};
		}
		const target = listOf(s, op.to.container, op.to.target);
		const slot = insertionSlot(target.items, op);
		const offsets = /* @__PURE__ */ new Map();
		if (slot !== null) {
			const ids = target.items.map((i) => i.id);
			ids.splice(slot, 0, INCOMING);
			const size = target.axis === "y" ? s.rect.height : s.rect.width;
			for (const [id, p] of target.wrap ? slotOffsets(target.items, ids) : insertOffsets(target.items, slot, size, target.axis)) offsets.set(id, p);
		}
		if (copying || from < 0) return {
			offsets,
			away: false
		};
		const rest = home.items.map((i) => i.id).filter((id) => id !== s.source.id);
		for (const [id, p] of home.wrap ? slotOffsets(home.items, rest) : removeOffsets(home.items, from, home.axis)) offsets.set(id, p);
		return {
			offsets,
			away: true
		};
	};
	const update = (state) => {
		const s = session;
		if (!s || state.phase !== "dragging") return;
		s.preview?.moveBy(s.shift.x === 0 && s.shift.y === 0 ? state.transform : {
			x: state.transform.x + s.shift.x,
			y: state.transform.y + s.shift.y
		});
		if (feedback === "move") setTranslate(s.el, localOffset(state.transform, s.scale));
		if (gaps) {
			const frame = frameFor(s, state.projection);
			const next = /* @__PURE__ */ new Map();
			for (const list of s.lists.values()) for (const item of list.items) {
				const offset = frame.offsets.get(item.id);
				if (offset && !(feedback === "move" && item.el === s.el)) next.set(item.el, localOffset(offset, s.scale));
			}
			for (const el of s.drawn.keys()) {
				if (next.has(el)) continue;
				setTranslate(el, null);
				s.drawn.delete(el);
			}
			for (const [el, offset] of next) {
				const key = `${offset.x} ${offset.y}`;
				if (s.drawn.get(el) === key) continue;
				if (!s.marked.has(el)) {
					el.setAttribute(SHIFTING_ATTR, "");
					s.marked.add(el);
				}
				setTranslate(el, offset);
				s.drawn.set(el, key);
			}
			if (feedback === "clone") s.el.setAttribute(PLACEHOLDER_ATTR, frame.away ? PLACEHOLDER_AWAY : feedback);
		}
		if (indicatorKind === "line") {
			const over = state.over;
			const target = over ? dnd.targetOf(over.id) : void 0;
			if (!over || !target) {
				indicator?.hide();
				return;
			}
			indicator ??= createDropIndicator({ anchor: options.anchor });
			indicator.show({
				el: target.el,
				rect: over.rect,
				position: over.position,
				...geometryOf(target.spec)
			});
		}
	};
	const clearShifts = (s) => {
		for (const el of s.drawn.keys()) setTranslate(el, null);
		for (const el of s.marked) el.removeAttribute(SHIFTING_ATTR);
		s.drawn.clear();
		s.marked.clear();
	};
	const flash = (el) => {
		if (options.flash === false) return;
		el.setAttribute(LANDED_ATTR, motionAllowed(options.motion) ? "motion" : "static");
		const timer = setTimeout(() => {
			flashTimers.delete(timer);
			el.removeAttribute(LANDED_ATTR);
		}, 700);
		flashTimers.add(timer);
	};
	const end = (event) => {
		const s = session;
		session = null;
		if (!s) return;
		indicator?.hide();
		const drawnAt = feedback === "move" ? toRect(s.el.getBoundingClientRect()) : null;
		clearShifts(s);
		if (feedback === "clone" && s.el.getAttribute("data-dnd-placeholder") === "away") s.el.setAttribute(PLACEHOLDER_ATTR, feedback);
		if (feedback === "move") setTranslate(s.el, null);
		const animate = motionAllowed(options.motion) && options.dropAnimation !== false;
		let done = false;
		let cancelFrame = null;
		let resolveSettle = () => {};
		lastSettle = new Promise((resolve) => {
			resolveSettle = resolve;
		});
		const finish = () => {
			if (done) return;
			done = true;
			cancelFrame?.();
			if (settling?.finish === finish) settling = null;
			s.preview?.remove();
			const landedEl = dnd.elementOf(s.source.id) ?? s.el;
			s.el.removeAttribute(PLACEHOLDER_ATTR);
			landedEl.removeAttribute(PLACEHOLDER_ATTR);
			const active = landedEl.ownerDocument.activeElement;
			if (s.hadFocus && landedEl.isConnected && !(active && landedEl.contains(active)) && landedEl instanceof HTMLElement) landedEl.focus({ preventScroll: true });
			if (event.op !== null && landedEl.isConnected) flash(landedEl);
			resolveSettle();
		};
		settling = {
			preview: s.preview,
			finish
		};
		cancelFrame = schedule(() => {
			cancelFrame = null;
			const landedEl = dnd.elementOf(s.source.id) ?? s.el;
			if (!animate || !landedEl.isConnected) return finish();
			if (drawnAt) playFlip(/* @__PURE__ */ new Map([[landedEl, drawnAt]]), { motion: options.motion });
			if (!s.preview) return finish();
			const timing = motionTiming(landedEl);
			s.preview.flyTo(toRect(landedEl.getBoundingClientRect()), {
				duration: timing.dropDuration,
				easing: timing.easing
			}).then(finish);
		});
	};
	const unmonitor = dnd.engine.monitor({
		onDragStart: start,
		onDragMove: update,
		onDragOver: update,
		onDragEnd: end
	});
	return {
		preview: () => session?.preview ?? settling?.preview ?? null,
		indicator: () => indicator,
		settled: () => lastSettle,
		destroy() {
			unmonitor();
			settling?.finish();
			if (session) {
				const s = session;
				session = null;
				s.preview?.remove();
				s.el.removeAttribute(PLACEHOLDER_ATTR);
				clearShifts(s);
				if (feedback === "move") setTranslate(s.el, null);
			}
			indicator?.destroy();
			indicator = null;
			for (const timer of flashTimers) clearTimeout(timer);
			flashTimers.clear();
		}
	};
}
//#endregion
export { FLASH_MS, INDICATOR_KINDS, attachPresentation };
