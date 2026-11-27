import { point, unionBoxes } from "./geometry.js";
//#region src/core/tree.ts
/** Every direction a tree can grow. */
const TREE_DIRECTIONS = [
	"down",
	"right",
	"left"
];
/** The layout used when none is given: growing down, 16 between siblings, 48 between levels. */
const DEFAULT_TREE_LAYOUT = {
	direction: "down",
	siblingGap: 16,
	levelGap: 48
};
function measure(node, access, opts) {
	const size = access.size(node);
	const vertical = opts.direction === "down";
	const main = vertical ? size.h : size.w;
	const cross = vertical ? size.w : size.h;
	const kids = access.children(node).map((c) => measure(c, access, opts));
	const kidsBreadth = kids.reduce((sum, k) => sum + k.breadth, 0) + Math.max(0, kids.length - 1) * opts.siblingGap;
	return {
		node,
		id: access.id(node),
		main,
		cross,
		breadth: Math.max(cross, kidsBreadth),
		kids
	};
}
/**
* Lay out one tree. The root's top-left (down) or left-middle (right/left) sits at the origin side;
* call `translateLayout` to move it. Collapsed subtrees are simply not returned by `children`.
*/
function layoutTree(root, access, options = {}) {
	const opts = {
		...DEFAULT_TREE_LAYOUT,
		...options
	};
	const nodes = /* @__PURE__ */ new Map();
	const links = [];
	const vertical = opts.direction === "down";
	const sign = opts.direction === "left" ? -1 : 1;
	const levelMain = [];
	const measureLevels = (m, depth) => {
		levelMain[depth] = Math.max(levelMain[depth] ?? 0, m.main);
		for (const k of m.kids) measureLevels(k, depth + 1);
	};
	const tree = measure(root, access, opts);
	measureLevels(tree, 0);
	const levelStart = [0];
	for (let d = 1; d < levelMain.length; d++) levelStart[d] = (levelStart[d - 1] ?? 0) + (levelMain[d - 1] ?? 0) + opts.levelGap;
	const place = (m, depth, crossStart, parentId) => {
		const crossCenter = crossStart + m.breadth / 2;
		const mainPos = levelStart[depth] ?? 0;
		const box = vertical ? {
			x: crossCenter - m.cross / 2,
			y: mainPos,
			w: m.cross,
			h: m.main
		} : {
			x: sign === 1 ? mainPos : -mainPos - m.main,
			y: crossCenter - m.cross / 2,
			w: m.main,
			h: m.cross
		};
		nodes.set(m.id, {
			...box,
			id: m.id,
			depth,
			parentId
		});
		let cursor = crossCenter - (m.kids.reduce((sum, k) => sum + k.breadth, 0) + Math.max(0, m.kids.length - 1) * opts.siblingGap) / 2;
		for (const k of m.kids) {
			place(k, depth + 1, cursor, m.id);
			cursor += k.breadth + opts.siblingGap;
		}
	};
	place(tree, 0, 0, null);
	for (const n of nodes.values()) {
		const parent = n.parentId ? nodes.get(n.parentId) : void 0;
		if (!parent) continue;
		links.push(vertical ? {
			from: parent.id,
			to: n.id,
			start: point(parent.x + parent.w / 2, parent.y + parent.h),
			end: point(n.x + n.w / 2, n.y)
		} : linkSideways(parent, n, sign));
	}
	return {
		nodes,
		links,
		bounds: unionBoxes([...nodes.values()]) ?? {
			x: 0,
			y: 0,
			w: 0,
			h: 0
		}
	};
}
function linkSideways(parent, child, sign) {
	return sign === 1 ? {
		from: parent.id,
		to: child.id,
		start: point(parent.x + parent.w, parent.y + parent.h / 2),
		end: point(child.x, child.y + child.h / 2)
	} : {
		from: parent.id,
		to: child.id,
		start: point(parent.x, parent.y + parent.h / 2),
		end: point(child.x + child.w, child.y + child.h / 2)
	};
}
/** Move every node and link by `d`. */
function translateLayout(layout, d) {
	const nodes = new Map([...layout.nodes].map(([id, n]) => [id, {
		...n,
		x: n.x + d.x,
		y: n.y + d.y
	}]));
	const shift = (p) => point(p.x + d.x, p.y + d.y);
	return {
		nodes,
		links: layout.links.map((l) => ({
			...l,
			start: shift(l.start),
			end: shift(l.end)
		})),
		bounds: {
			...layout.bounds,
			x: layout.bounds.x + d.x,
			y: layout.bounds.y + d.y
		}
	};
}
/**
* A balanced mind map: the root's children split into a right and a left half by subtree size
* (first half right, as most tools do), each laid out sideways, the root centred between them.
*/
function layoutMindMap(root, access, options = {}) {
	if (!options.balanced) return layoutTree(root, access, {
		...options,
		direction: "right"
	});
	const kids = access.children(root);
	const weights = kids.map((k) => layoutTree(k, access, {
		...options,
		direction: "right"
	}).bounds.h);
	const total = weights.reduce((a, b) => a + b, 0);
	let acc = 0;
	let split = kids.length;
	for (const [i, w] of weights.entries()) {
		if (acc >= total / 2) {
			split = i;
			break;
		}
		acc += w;
	}
	const right = kids.slice(0, Math.max(1, split));
	const left = kids.slice(Math.max(1, split));
	const only = (subset) => ({
		...access,
		children: (n) => n === root ? subset : access.children(n)
	});
	const r = layoutTree(root, only(right), {
		...options,
		direction: "right"
	});
	const l = layoutTree(root, only(left), {
		...options,
		direction: "left"
	});
	const rootId = access.id(root);
	const rr = r.nodes.get(rootId);
	const lr = l.nodes.get(rootId);
	if (!rr || !lr) return r;
	const lShifted = translateLayout(l, point(rr.x + rr.w - (lr.x + lr.w), rr.y + rr.h / 2 - (lr.y + lr.h / 2)));
	const nodes = new Map([...lShifted.nodes, ...r.nodes]);
	return {
		nodes,
		links: [...r.links, ...lShifted.links],
		bounds: unionBoxes([...nodes.values()]) ?? r.bounds
	};
}
/** Every direction arrow-key navigation can move in. */
const NAV_DIRECTIONS = [
	"up",
	"down",
	"left",
	"right"
];
/**
* The node an arrow key moves to: the nearest laid-out node whose centre lies in that direction,
* favouring nodes straight ahead over nodes off to the side. Null at the edge.
*/
function nearestInDirection(layout, fromId, dir) {
	const from = layout.nodes.get(fromId);
	if (!from) return null;
	const fc = point(from.x + from.w / 2, from.y + from.h / 2);
	let best = null;
	let bestScore = Infinity;
	for (const n of layout.nodes.values()) {
		if (n.id === fromId) continue;
		const dx = n.x + n.w / 2 - fc.x;
		const dy = n.y + n.h / 2 - fc.y;
		const ahead = dir === "right" ? dx : dir === "left" ? -dx : dir === "down" ? dy : -dy;
		const side = dir === "right" || dir === "left" ? Math.abs(dy) : Math.abs(dx);
		if (ahead <= 1) continue;
		const score = ahead + side * 2;
		if (score < bestScore) {
			bestScore = score;
			best = n.id;
		}
	}
	return best;
}
/** A smooth link path: a cubic curve leaving and reaching along the layout's main axis. */
function linkPath(link, vertical) {
	const { start: a, end: b } = link;
	if (vertical) {
		const my = (a.y + b.y) / 2;
		return `M ${a.x} ${a.y} C ${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
	}
	const mx = (a.x + b.x) / 2;
	return `M ${a.x} ${a.y} C ${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
}
/** An elbow link (org charts): down, across, down. */
function elbowPath(link) {
	const { start: a, end: b } = link;
	const my = (a.y + b.y) / 2;
	return `M ${a.x} ${a.y} V ${my} H ${b.x} V ${b.y}`;
}
//#endregion
export { DEFAULT_TREE_LAYOUT, NAV_DIRECTIONS, TREE_DIRECTIONS, elbowPath, layoutMindMap, layoutTree, linkPath, nearestInDirection, translateLayout };
