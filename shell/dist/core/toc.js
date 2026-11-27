//#region src/core/toc.ts
/**
* Nests `headings` by level. The shallowest level present is depth 0, so a page whose top headings are `h2`s does not render an empty `h1` tier;
* a skipped level (an `h4` straight under an `h2`) nests one step, not two. `maxDepth` drops deeper headings (default: keep all).
*/
function buildTocTree(headings, maxDepth = Number.POSITIVE_INFINITY) {
	const roots = [];
	const stack = [];
	for (const heading of headings) {
		while (stack.length > 0 && (stack[stack.length - 1]?.level ?? 0) >= heading.level) stack.pop();
		const depth = stack.length;
		if (depth >= maxDepth) continue;
		const node = {
			...heading,
			depth,
			children: []
		};
		const parent = stack[stack.length - 1];
		if (parent) parent.children.push(node);
		else roots.push(node);
		stack.push(node);
	}
	return roots;
}
/** Every node of a tree in document order (the order the spy and the keyboard follow). */
function flattenToc(nodes) {
	return nodes.flatMap((node) => [node, ...flattenToc(node.children)]);
}
/**
* Where each heading is relative to the reading band at the top of the viewport (below a sticky header's `offset`): `above` it (read past),
* `in` it, or `below` it (not reached).
*/
const TOC_HEADING_POSITIONS = [
	"above",
	"in",
	"below"
];
/**
* The heading the reader is in, from each heading's position (in document order):
* - the first heading inside the reading band, if any;
* - otherwise the last heading already scrolled past (its section is still on screen below it);
* - otherwise null (the reader is above the first heading: nothing is active yet).
* Unknown positions (a heading the observer has not reported) count as `below`.
*/
function pickActiveHeading(order, positions) {
	const inBand = order.find((id) => positions.get(id) === "in");
	if (inBand !== void 0) return inBand;
	let last = null;
	for (const id of order) if (positions.get(id) === "above") last = id;
	return last;
}
/** A heading text as an id (`"Getting started!"` → `"getting-started"`): for headings that have none, so their link has a target. */
function slugifyHeading(text) {
	return text.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim().replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-+|-+$/g, "");
}
//#endregion
export { TOC_HEADING_POSITIONS, buildTocTree, flattenToc, pickActiveHeading, slugifyHeading };
