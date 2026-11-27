import { nodeRect } from "./geometry.js";
//#region src/core/layout.ts
/** Auto-layout directions: `LR` places ranks as columns left to right, `TB` as rows top to bottom. */
const LAYOUT_DIRECTIONS = ["LR", "TB"];
const DEFAULTS = {
	direction: "LR",
	rankGap: 72,
	nodeGap: 28,
	sweeps: 4,
	origin: {
		x: 0,
		y: 0
	}
};
/** Rank of every node: 0 for sources, else one more than its deepest predecessor; cycles are broken first. */
function rankNodes(nodeIds, edges) {
	const ids = new Set(nodeIds);
	const out = /* @__PURE__ */ new Map();
	for (const id of nodeIds) out.set(id, []);
	for (const e of edges) if (ids.has(e.source) && ids.has(e.target) && e.source !== e.target) out.get(e.source)?.push(e.target);
	const state = /* @__PURE__ */ new Map();
	const dag = /* @__PURE__ */ new Map();
	for (const id of nodeIds) dag.set(id, []);
	const visit = (id) => {
		state.set(id, 1);
		for (const next of out.get(id) ?? []) {
			const s = state.get(next);
			if (s === 1) continue;
			dag.get(id)?.push(next);
			if (s === void 0) visit(next);
		}
		state.set(id, 2);
	};
	for (const id of nodeIds) if (!state.has(id)) visit(id);
	const indeg = /* @__PURE__ */ new Map();
	for (const id of nodeIds) indeg.set(id, 0);
	for (const targets of dag.values()) for (const t of targets) indeg.set(t, (indeg.get(t) ?? 0) + 1);
	const rank = /* @__PURE__ */ new Map();
	const queue = nodeIds.filter((id) => indeg.get(id) === 0);
	for (const id of queue) rank.set(id, 0);
	for (let i = 0; i < queue.length; i++) {
		const id = queue[i];
		if (id === void 0) continue;
		const r = rank.get(id) ?? 0;
		for (const t of dag.get(id) ?? []) {
			rank.set(t, Math.max(rank.get(t) ?? 0, r + 1));
			const left = (indeg.get(t) ?? 0) - 1;
			indeg.set(t, left);
			if (left === 0) queue.push(t);
		}
	}
	return rank;
}
/** Positions for every node of `graph`; nodes keep their ids and data, only `position` changes. */
function layoutGraph(graph, sizes, options = {}) {
	const o = {
		...DEFAULTS,
		...options
	};
	const lr = o.direction === "LR";
	const ids = graph.nodes.map((n) => n.id);
	const rank = rankNodes(ids, graph.edges);
	const ranks = [];
	for (const id of ids) {
		const r = rank.get(id) ?? 0;
		(ranks[r] ??= []).push(id);
	}
	const preds = /* @__PURE__ */ new Map();
	const succs = /* @__PURE__ */ new Map();
	for (const id of ids) {
		preds.set(id, []);
		succs.set(id, []);
	}
	for (const e of graph.edges) if ((rank.get(e.source) ?? 0) < (rank.get(e.target) ?? 0)) {
		preds.get(e.target)?.push(e.source);
		succs.get(e.source)?.push(e.target);
	}
	const index = /* @__PURE__ */ new Map();
	const reindex = () => ranks.forEach((row) => row.forEach((id, i) => index.set(id, i)));
	reindex();
	const sortBy = (row, neighbours) => {
		const keyed = row.map((id, i) => {
			const ns = neighbours.get(id) ?? [];
			return {
				id,
				bary: ns.length === 0 ? i : ns.reduce((sum, n) => sum + (index.get(n) ?? 0), 0) / ns.length,
				i
			};
		});
		keyed.sort((a, b) => a.bary - b.bary || a.i - b.i);
		row.splice(0, row.length, ...keyed.map((k) => k.id));
	};
	for (let s = 0; s < o.sweeps; s++) {
		for (let r = 1; r < ranks.length; r++) {
			const row = ranks[r];
			if (row) sortBy(row, preds);
			reindex();
		}
		for (let r = ranks.length - 2; r >= 0; r--) {
			const row = ranks[r];
			if (row) sortBy(row, succs);
			reindex();
		}
	}
	const byId = new Map(graph.nodes.map((n) => [n.id, n]));
	const size = (id) => {
		const n = byId.get(id);
		const r = n ? nodeRect(n, sizes) : {
			width: 0,
			height: 0
		};
		return lr ? {
			main: r.width,
			cross: r.height
		} : {
			main: r.height,
			cross: r.width
		};
	};
	const extents = ranks.map((row) => row.reduce((sum, id) => sum + size(id).cross, 0) + Math.max(0, row.length - 1) * o.nodeGap);
	const widest = Math.max(0, ...extents);
	const positions = /* @__PURE__ */ new Map();
	let main = 0;
	ranks.forEach((row, r) => {
		const depth = Math.max(0, ...row.map((id) => size(id).main));
		let cross = (widest - (extents[r] ?? 0)) / 2;
		for (const id of row) {
			const s = size(id);
			const m = main + (depth - s.main) / 2;
			positions.set(id, lr ? {
				x: o.origin.x + m,
				y: o.origin.y + cross
			} : {
				x: o.origin.x + cross,
				y: o.origin.y + m
			});
			cross += s.cross + o.nodeGap;
		}
		main += depth + o.rankGap;
	});
	return {
		nodes: graph.nodes.map((n) => {
			const p = positions.get(n.id);
			return p && !n.locked ? {
				...n,
				position: p
			} : n;
		}),
		edges: graph.edges
	};
}
//#endregion
export { LAYOUT_DIRECTIONS, layoutGraph, rankNodes };
