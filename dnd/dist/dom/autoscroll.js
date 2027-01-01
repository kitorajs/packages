import { composedParent, hasDom } from "./env.js";
import { documentScroller, isScrollContainer, toRect } from "./measure.js";
//#region src/dom/autoscroll.ts
/** Defaults: a 56 px band, 1200 px/s at the edge, half a second of ramp, 96 px of overflow, any direction that can move. */
const DEFAULT_AUTO_SCROLL = {
	threshold: 56,
	maxSpeed: 1200,
	rampMs: 500,
	overflow: 96,
	towardTargets: false
};
/** A band is at most this share of the scroller, so the start and end bands never overlap. */
const MAX_BAND_SHARE = 1 / 3;
/** The frame time the ramp maths assumes when a frame reports none (the first frame). */
const NOMINAL_FRAME_MS = 1e3 / 60;
/** Longest frame counted: a tab that was hidden for seconds must not scroll a page's worth in one step. */
const MAX_FRAME_MS = 100;
const MS_PER_SECOND = 1e3;
/**
* Signed depth in [-1, 1] of `pos` in the start (-) or end (+) band of the
* span `[start, start + size)`: 0 outside the bands, growing quadratically
* towards the edge, ±1 at or past the edge up to `overflow` px beyond it, 0
* further out.
*/
function edgeFraction(pos, start, size, options) {
	const band = Math.min(options.threshold, size * MAX_BAND_SHARE);
	if (band <= 0) return 0;
	const fromStart = pos - start;
	const fromEnd = start + size - pos;
	if (fromStart < -options.overflow || fromEnd < -options.overflow) return 0;
	if (fromStart < band) return -Math.min(1, ((band - fromStart) / band) ** 2);
	if (fromEnd < band) return Math.min(1, ((band - fromEnd) / band) ** 2);
	return 0;
}
/** Not scrolling. */
const IDLE_AXIS = {
	dir: 0,
	since: 0
};
/**
* The next state and the speed (px per second, signed) for one axis.
* Hysteresis (D69): the direction never flips in one step; a fraction of the
* opposite sign first returns to idle, and the new direction ramps up from
* zero, so a pointer held still at an edge never makes a scroller shake.
*/
function stepAxis(prev, fraction, now, options) {
	const dir = fraction > 0 ? 1 : fraction < 0 ? -1 : 0;
	if (dir === 0) return {
		state: IDLE_AXIS,
		speed: 0
	};
	if (prev.dir !== 0 && prev.dir !== dir) return {
		state: IDLE_AXIS,
		speed: 0
	};
	const state = prev.dir === dir ? prev : {
		dir,
		since: now
	};
	const ramp = options.rampMs > 0 ? Math.min(1, (now - state.since) / options.rampMs) : 1;
	return {
		state,
		speed: fraction * options.maxSpeed * ramp
	};
}
/** The viewport box of a scroller: the visual viewport for the document scroller, else its border box clipped to the viewport. */
function scrollerRect(el, root) {
	const view = {
		left: 0,
		top: 0,
		width: window.innerWidth,
		height: window.innerHeight
	};
	if (el === root) return view;
	const r = toRect(el.getBoundingClientRect());
	const left = Math.max(r.left, 0);
	const top = Math.max(r.top, 0);
	return {
		left,
		top,
		width: Math.max(0, Math.min(r.left + r.width, view.width) - left),
		height: Math.max(0, Math.min(r.top + r.height, view.height) - top)
	};
}
/** The innermost element at a viewport point, descending into open shadow roots (D145). */
function deepElementFromPoint(p) {
	let el = document.elementFromPoint(p.x, p.y);
	while (el?.shadowRoot) {
		const inner = el.shadowRoot.elementFromPoint(p.x, p.y);
		if (!inner || inner === el) break;
		el = inner;
	}
	return el;
}
/** Scroll containers from `el` outwards (D67), not including the document scroller. */
function scrollAncestors(el) {
	const out = [];
	const root = documentScroller();
	for (let node = el; node && node !== root && node !== document.body; node = composedParent(node)) if (isScrollContainer(node)) out.push(node);
	return out;
}
/** Scroll positions within this many px of a limit count as at the limit (fractional offsets on HiDPI). */
const LIMIT_EPSILON_PX = 1;
/**
* True when `el` can still scroll on `axis` in direction `dir`. Range-based,
* not trial-based, so a sub-pixel step at the start of the ramp does not read
* as "stuck" and hand the scroll to an outer scroller. RTL-aware: a
* right-to-left scroller's `scrollLeft` runs from 0 down to -max.
*/
function canScroll(el, axis, dir) {
	if (axis === "y") {
		const max = el.scrollHeight - el.clientHeight;
		return dir > 0 ? el.scrollTop < max - LIMIT_EPSILON_PX : el.scrollTop > LIMIT_EPSILON_PX;
	}
	const max = el.scrollWidth - el.clientWidth;
	if (max <= LIMIT_EPSILON_PX) return false;
	const rtl = getComputedStyle(el).direction === "rtl";
	const low = rtl ? -max : 0;
	const high = rtl ? 0 : max;
	return dir > 0 ? el.scrollLeft < high - LIMIT_EPSILON_PX : el.scrollLeft > low + LIMIT_EPSILON_PX;
}
/**
* True when one of `targets` (viewport rects) reaches past the scroller box `r` on `axis` in direction `dir`: scrolling
* that way would bring a hidden target into sight (`towardTargets`).
*/
function targetBeyond(targets, r, axis, dir) {
	return targets.some((t) => {
		if (axis === "y") return dir > 0 ? t.top + t.height > r.top + r.height + LIMIT_EPSILON_PX : t.top < r.top - LIMIT_EPSILON_PX;
		return dir > 0 ? t.left + t.width > r.left + r.width + LIMIT_EPSILON_PX : t.left < r.left - LIMIT_EPSILON_PX;
	});
}
/** The DOM driver; see the file header. */
function createAutoScroller(source, options = {}) {
	const o = {
		...DEFAULT_AUTO_SCROLL,
		...options
	};
	let states = /* @__PURE__ */ new WeakMap();
	let last = 0;
	return {
		reset() {
			states = /* @__PURE__ */ new WeakMap();
			last = 0;
		},
		frame(now) {
			if (!hasDom()) return false;
			const p = source.pointer();
			const dt = Math.min(MAX_FRAME_MS, last === 0 ? NOMINAL_FRAME_MS : now - last);
			last = now;
			if (!p) return false;
			const root = documentScroller();
			const seen = /* @__PURE__ */ new Set();
			const scrollers = [];
			const add = (els) => {
				for (const el of els) {
					if (seen.has(el)) continue;
					seen.add(el);
					scrollers.push(el);
				}
			};
			add(scrollAncestors(deepElementFromPoint(p)));
			for (const el of source.related()) add(scrollAncestors(el));
			add([root]);
			const targetBoxes = o.towardTargets ? (source.targets?.() ?? []).map((t) => ({
				el: t,
				rect: toRect(t.getBoundingClientRect())
			})) : [];
			const hides = (el, r, axis, dir) => !o.towardTargets || targetBeyond(targetBoxes.filter((t) => el === root || el.contains(t.el)).map((t) => t.rect), r, axis, dir);
			let moved = false;
			const done = {
				x: false,
				y: false
			};
			for (const el of scrollers) {
				const r = scrollerRect(el, root);
				if (r.width === 0 || r.height === 0) continue;
				const prev = states.get(el) ?? {
					x: IDLE_AXIS,
					y: IDLE_AXIS,
					carryX: 0,
					carryY: 0
				};
				const inX = p.x >= r.left - o.overflow && p.x <= r.left + r.width + o.overflow;
				const inY = p.y >= r.top - o.overflow && p.y <= r.top + r.height + o.overflow;
				const sy = stepAxis(prev.y, done.y || !inX ? 0 : edgeFraction(p.y, r.top, r.height, o), now, o);
				const sx = stepAxis(prev.x, done.x || !inY ? 0 : edgeFraction(p.x, r.left, r.width, o), now, o);
				let carryY = sy.state.dir === 0 ? 0 : prev.carryY;
				let carryX = sx.state.dir === 0 ? 0 : prev.carryX;
				if (sy.state.dir !== 0 && canScroll(el, "y", sy.state.dir) && hides(el, r, "y", sy.state.dir)) {
					done.y = true;
					carryY += sy.speed * dt / MS_PER_SECOND;
					const whole = Math.trunc(carryY);
					if (whole !== 0) {
						el.scrollTop += whole;
						carryY -= whole;
						moved = true;
					}
				}
				if (sx.state.dir !== 0 && canScroll(el, "x", sx.state.dir) && hides(el, r, "x", sx.state.dir)) {
					done.x = true;
					carryX += sx.speed * dt / MS_PER_SECOND;
					const whole = Math.trunc(carryX);
					if (whole !== 0) {
						el.scrollLeft += whole;
						carryX -= whole;
						moved = true;
					}
				}
				states.set(el, {
					x: sx.state,
					y: sy.state,
					carryX,
					carryY
				});
				if (done.x && done.y) break;
			}
			return moved;
		}
	};
}
//#endregion
export { DEFAULT_AUTO_SCROLL, IDLE_AXIS, canScroll, createAutoScroller, deepElementFromPoint, edgeFraction, scrollAncestors, stepAxis, targetBeyond };
