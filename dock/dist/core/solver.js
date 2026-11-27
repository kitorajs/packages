import { PRIORITIES } from "./vocabulary.js";
//#region src/core/solver.ts
/** Sub-pixel slack for float comparisons in the solver. */
const EPSILON = 1e-6;
/** Below this drift a sum counts as exactly 1, so re-normalising never changes stored fractions. */
const SUM_EXACT = 1e-9;
const minOf = (p) => Math.max(0, p.pane?.minPx ?? 0);
const maxOf = (p) => Math.max(minOf(p), p.pane?.maxPx ?? Number.POSITIVE_INFINITY);
const collapsedPxOf = (p) => Math.max(0, p.pane?.collapsedPx ?? 0);
const priorityOf = (p) => p.pane?.priority ?? "normal";
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
/**
* Hands `delta` px (positive = grow, negative = shrink) to the open panes in
* priority order (DK9): each tier takes what it can within min / max, shared in
* proportion to current size (equally when all are zero); the rest falls to the
* next tier. Returns what could not be placed.
*/
function distribute(px, panes, open, delta) {
	let left = delta;
	for (const tier of PRIORITIES) {
		if (Math.abs(left) < EPSILON) break;
		let movable = open.filter((i) => priorityOf(panes[i]) === tier);
		while (movable.length > 0 && Math.abs(left) > EPSILON) {
			const room = (i) => left > 0 ? maxOf(panes[i]) - px[i] : px[i] - minOf(panes[i]);
			movable = movable.filter((i) => room(i) > EPSILON);
			if (movable.length === 0) break;
			const weights = movable.map((i) => Math.max(px[i], 0));
			const total = sum(weights);
			let placed = 0;
			movable.forEach((i, k) => {
				const share = total > EPSILON ? left * weights[k] / total : left / movable.length;
				const step = Math.sign(share) * Math.min(Math.abs(share), room(i));
				px[i] = px[i] + step;
				placed += step;
			});
			left -= placed;
			if (Math.abs(placed) < EPSILON) break;
		}
	}
	return left;
}
/**
* Pixel sizes for every pane of a split in a container of `containerPx`
* (already net of sashes). Always returns non-negative sizes that sum to
* `containerPx` (for a container ≥ 0), whatever the constraints.
*/
function solveSizes(input, containerPx) {
	const { panes } = input;
	const container = Math.max(0, containerPx);
	if (panes.length === 0) return [];
	const px = panes.map((p) => p.collapsed ? collapsedPxOf(p) : 0);
	const open = panes.flatMap((p, i) => p.collapsed ? [] : [i]);
	const fixed = sum(px);
	if (open.length === 0) {
		px[px.length - 1] = px[px.length - 1] + (container - fixed);
		return clampNonNegative(px, container);
	}
	const available = container - fixed;
	const fractions = open.map((i) => Math.max(0, panes[i].size));
	const fractionTotal = sum(fractions);
	const basis = input.basisPx !== void 0 && input.basisPx > 0 ? input.basisPx - fixed : available;
	open.forEach((i, k) => {
		px[i] = fractionTotal > EPSILON ? basis * fractions[k] / fractionTotal : basis / open.length;
	});
	for (const i of open) px[i] = Math.min(maxOf(panes[i]), Math.max(minOf(panes[i]), px[i]));
	const rest = distribute(px, panes, open, available - sum(open.map((i) => px[i])));
	if (rest > EPSILON) {
		const target = PRIORITIES.flatMap((tier) => open.filter((i) => priorityOf(panes[i]) === tier))[0] ?? open[0];
		px[target] = px[target] + rest;
	} else if (rest < -1e-6) {
		const mins = open.map((i) => minOf(panes[i]));
		const minTotal = sum(mins);
		const room = Math.max(0, available);
		open.forEach((i, k) => {
			px[i] = minTotal > EPSILON ? room * mins[k] / minTotal : room / open.length;
		});
	}
	return clampNonNegative(px, container);
}
/** Guards the "non-negative, sums to the container" contract against float drift. */
function clampNonNegative(px, container) {
	const out = px.map((v) => v > 0 ? v : 0);
	const drift = container - sum(out);
	if (Math.abs(drift) > EPSILON) {
		const last = out.findLastIndex((v) => v > 0);
		const at = last >= 0 ? last : out.length - 1;
		out[at] = Math.max(0, out[at] + drift);
	}
	return out;
}
/**
* Moves the sash between panes `index` and `index + 1` by `delta` px (DK3).
* Space comes from the panes on the shrinking side, nearest first, each down
* to its minimum, and goes to the nearest pane on the growing side, then the
* next, each up to its maximum (VS Code's cascading sash), so a long drag
* pushes past a pane that has hit its limit. A collapsible neighbour dragged
* below half of its minimum snaps closed, and a collapsed one dragged out past
* that point snaps open at its minimum (DK6, DK7).
*/
function dragSash(input) {
	const { index, delta } = input;
	const px = [...input.px];
	const collapsed = [...input.collapsed];
	const pane = (i) => input.panes[i] ?? {};
	const min = (i) => collapsed[i] ? Math.max(0, pane(i).collapsedPx ?? 0) : Math.max(0, pane(i).minPx ?? 0);
	const max = (i) => collapsed[i] ? Math.max(0, pane(i).collapsedPx ?? 0) : Math.max(min(i), pane(i).maxPx ?? Number.POSITIVE_INFINITY);
	if (index < 0 || index >= px.length - 1 || delta === 0) return {
		px,
		collapsed
	};
	const shrinking = delta > 0 ? index + 1 : index;
	const growing = delta > 0 ? index : index + 1;
	const snap = (i, want) => {
		const p = pane(i);
		if (!p.collapsible) return;
		const threshold = (p.minPx ?? 0) / 2;
		if (!collapsed[i] && want < threshold) collapsed[i] = true;
		else if (collapsed[i] && want >= threshold && want > (p.collapsedPx ?? 0)) collapsed[i] = false;
	};
	snap(shrinking, px[shrinking] - Math.abs(delta));
	if (collapsed[growing]) snap(growing, px[growing] + Math.abs(delta));
	const jumps = [shrinking, growing].map((i) => {
		const target = collapsed[i] ? Math.max(0, pane(i).collapsedPx ?? 0) : Math.max(px[i], min(i));
		return collapsed[i] !== (input.collapsed[i] ?? false) ? target - px[i] : 0;
	});
	const snapped = jumps.some((j) => j !== 0);
	let amount = Math.abs(delta);
	if (snapped) amount = Math.abs(jumps[0] !== 0 ? jumps[0] : jumps[1]);
	const step = delta > 0 ? 1 : -1;
	const shrinkOrder = [];
	for (let i = shrinking; i >= 0 && i < px.length; i += step) shrinkOrder.push(i);
	const growOrder = [];
	for (let i = growing; i >= 0 && i < px.length; i -= step) growOrder.push(i);
	const canGive = sum(shrinkOrder.map((i) => Math.max(0, px[i] - min(i))));
	const canTake = sum(growOrder.map((i) => Math.max(0, max(i) - px[i])));
	if (snapped) {
		if (!(jumps[0] !== 0 ? canTake >= amount - EPSILON : canGive >= amount - EPSILON)) return {
			px: [...input.px],
			collapsed: [...input.collapsed]
		};
	}
	const travel = Math.min(amount, canGive, canTake);
	let give = travel;
	for (const i of shrinkOrder) {
		const g = Math.min(give, Math.max(0, px[i] - min(i)));
		px[i] = px[i] - g;
		give -= g;
	}
	let take = travel;
	for (const i of growOrder) {
		const t = Math.min(take, Math.max(0, max(i) - px[i]));
		px[i] = px[i] + t;
		take -= t;
	}
	return {
		px,
		collapsed
	};
}
/**
* Stored fractions from pixel sizes (DK5). Open panes get their share of the
* open space; a collapsed pane keeps its previous fraction (what it expands
* back to). The result sums to 1.
*/
function fractionsOf(px, collapsed, previous) {
	const n = px.length;
	if (n === 0) return [];
	const keptFor = (i) => Math.max(0, previous[i] ?? 1 / n);
	const kept = sum(px.map((_, i) => collapsed[i] ? keptFor(i) : 0));
	const openPx = sum(px.map((v, i) => collapsed[i] ? 0 : v));
	const openShare = Math.max(0, 1 - Math.min(kept, 1));
	return normalizeFractions(px.map((v, i) => collapsed[i] ? keptFor(i) : openPx > EPSILON ? v / openPx * openShare : openShare / Math.max(1, collapsed.filter((c) => !c).length)));
}
/** Fractions scaled to sum to 1 (equal shares when all are zero or invalid). */
function normalizeFractions(sizes) {
	const clean = sizes.map((s) => Number.isFinite(s) && s > 0 ? s : 0);
	const total = sum(clean);
	if (total <= EPSILON) return clean.map(() => 1 / Math.max(1, clean.length));
	if (Math.abs(total - 1) < SUM_EXACT) return clean;
	return clean.map((s) => s / total);
}
//#endregion
export { dragSash, fractionsOf, normalizeFractions, solveSizes };
