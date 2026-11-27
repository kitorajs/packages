import { TIER_RANK } from "./vocabulary.js";
//#region src/core/zorder.ts
/** The paint rank of an app-modal window and its owned windows: above the `above` tier, so nothing it blocks can cover it. */
const MODAL_RANK = TIER_RANK.above + 1;
/** The top-level window of `id`'s owner chain (itself when it has no owner). A missing or cyclic owner ends the walk. */
function rootOf(id, nodes) {
	let current = id;
	const seen = /* @__PURE__ */ new Set();
	for (;;) {
		seen.add(current);
		const owner = nodes.get(current)?.owner ?? null;
		if (owner === null || !nodes.has(owner) || seen.has(owner)) return current;
		current = owner;
	}
}
/** True when `ancestor` is on `id`'s owner chain (not `id` itself). */
function isOwnedBy(id, ancestor, nodes) {
	let current = nodes.get(id)?.owner ?? null;
	const seen = /* @__PURE__ */ new Set();
	while (current !== null && !seen.has(current)) {
		if (current === ancestor) return true;
		seen.add(current);
		current = nodes.get(current)?.owner ?? null;
	}
	return false;
}
/** `id` and every window it owns, directly or not, in `stack` order. */
function subtreeOf(id, stack, nodes) {
	return stack.filter((x) => x === id || isOwnedBy(x, id, nodes));
}
/**
* The stack with `id` raised (rule 1): its owner group moves to the top, and
* inside the group `id` with its own subtree goes last, so the window and the
* palettes it owns paint above its owner and its siblings.
*/
function raise(stack, id, nodes) {
	if (!stack.includes(id)) return [...stack];
	const root = rootOf(id, nodes);
	const group = stack.filter((x) => rootOf(x, nodes) === root);
	const sub = subtreeOf(id, group, nodes);
	const rest = group.filter((x) => !sub.includes(x));
	return [
		...stack.filter((x) => !group.includes(x)),
		...rest,
		...sub
	];
}
/** The highest tier on `id`'s owner chain, itself included (rule 2). */
function effectiveTier(id, nodes) {
	const self = nodes.get(id);
	let rank = self?.modal ? MODAL_RANK : TIER_RANK[self?.tier ?? "normal"];
	let current = nodes.get(id)?.owner ?? null;
	const seen = /* @__PURE__ */ new Set([id]);
	while (current !== null && !seen.has(current)) {
		seen.add(current);
		const node = nodes.get(current);
		if (!node) break;
		rank = Math.max(rank, node.modal ? MODAL_RANK : TIER_RANK[node.tier]);
		current = node.owner;
	}
	return rank;
}
/** Paint order, bottom first: the activation stack stably sorted by effective tier (rule 2). */
function paintOrder(stack, nodes) {
	return stack.map((id, index) => ({
		id,
		index,
		tier: effectiveTier(id, nodes)
	})).toSorted((a, b) => a.tier - b.tier || a.index - b.index).map((x) => x.id);
}
//#endregion
export { MODAL_RANK, effectiveTier, isOwnedBy, paintOrder, raise, rootOf, subtreeOf };
