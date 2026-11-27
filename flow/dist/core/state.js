import { EMPTY_SELECTION } from "./model.js";
//#region src/core/state.ts
/** How a select action combines with the current selection: replace it, add to it, or toggle each id. */
const SELECT_MODES = [
	"replace",
	"add",
	"toggle"
];
/** A fresh editor state for `graph`: nothing selected, no sizes, empty history. */
function createFlowState(graph, viewport = {
	x: 0,
	y: 0,
	zoom: 1
}) {
	return {
		graph,
		selection: EMPTY_SELECTION,
		viewport,
		sizes: {},
		past: [],
		future: []
	};
}
/** Replaces the graph and records the old one for undo. */
function commit(state, graph) {
	if (graph === state.graph) return state;
	const past = [...state.past, state.graph];
	return {
		...state,
		graph,
		past: past.length > 100 ? past.slice(past.length - 100) : past,
		future: []
	};
}
/** Drops selected ids that no longer exist (after undo, delete or load). */
function pruneSelection(selection, graph) {
	const nodes = new Set(graph.nodes.map((n) => n.id));
	const edges = new Set(graph.edges.map((e) => e.id));
	const keptNodes = selection.nodes.filter((id) => nodes.has(id));
	const keptEdges = selection.edges.filter((id) => edges.has(id));
	return keptNodes.length === selection.nodes.length && keptEdges.length === selection.edges.length ? selection : {
		nodes: keptNodes,
		edges: keptEdges
	};
}
function combine(current, next, mode) {
	if (mode === "replace") return next;
	if (mode === "add") return [.../* @__PURE__ */ new Set([...current, ...next])];
	const set = new Set(current);
	for (const id of next) if (set.has(id)) set.delete(id);
	else set.add(id);
	return [...set];
}
/** Removes nodes and edges, plus every edge touching a removed node. Locked nodes stay. */
function removeFromGraph(graph, nodeIds, edgeIds) {
	const locked = new Set(graph.nodes.filter((n) => n.locked).map((n) => n.id));
	const nodes = new Set(nodeIds.filter((id) => !locked.has(id)));
	const edges = new Set(edgeIds);
	if (nodes.size === 0 && edges.size === 0) return graph;
	return {
		nodes: graph.nodes.filter((n) => !nodes.has(n.id)),
		edges: graph.edges.filter((e) => !edges.has(e.id) && !nodes.has(e.source) && !nodes.has(e.target))
	};
}
function moveNodes(graph, positionOf) {
	let changed = false;
	const nodes = graph.nodes.map((n) => {
		const p = n.locked ? void 0 : positionOf(n);
		if (!p || p.x === n.position.x && p.y === n.position.y) return n;
		changed = true;
		return {
			...n,
			position: p
		};
	});
	return changed ? {
		...graph,
		nodes
	} : graph;
}
/** The editor reducer: applies one action and returns the next state, recording graph changes for undo. */
function flowReducer(state, action) {
	switch (action.type) {
		case "viewport": return {
			...state,
			viewport: action.viewport
		};
		case "select": return {
			...state,
			selection: {
				nodes: action.nodes ? combine(state.selection.nodes, action.nodes, action.mode) : action.mode === "replace" ? [] : state.selection.nodes,
				edges: action.edges ? combine(state.selection.edges, action.edges, action.mode) : action.mode === "replace" ? [] : state.selection.edges
			}
		};
		case "selectAll": return {
			...state,
			selection: {
				nodes: state.graph.nodes.map((n) => n.id),
				edges: state.graph.edges.map((e) => e.id)
			}
		};
		case "clearSelection": return state.selection.nodes.length === 0 && state.selection.edges.length === 0 ? state : {
			...state,
			selection: EMPTY_SELECTION
		};
		case "checkpoint": return {
			...state,
			past: [...state.past, state.graph].slice(-100),
			future: []
		};
		case "move": return {
			...state,
			graph: moveNodes(state.graph, (n) => action.positions[n.id])
		};
		case "nudge": {
			const ids = new Set(action.ids);
			return commit(state, moveNodes(state.graph, (n) => ids.has(n.id) ? {
				x: n.position.x + action.delta.x,
				y: n.position.y + action.delta.y
			} : void 0));
		}
		case "connect": return commit(state, {
			...state.graph,
			edges: [...state.graph.edges, action.edge]
		});
		case "add": {
			const next = commit(state, {
				nodes: [...state.graph.nodes, ...action.nodes],
				edges: [...state.graph.edges, ...action.edges ?? []]
			});
			return action.select ? {
				...next,
				selection: {
					nodes: action.nodes.map((n) => n.id),
					edges: (action.edges ?? []).map((e) => e.id)
				}
			} : next;
		}
		case "remove": {
			const next = commit(state, removeFromGraph(state.graph, action.nodes, action.edges));
			return {
				...next,
				selection: pruneSelection(next.selection, next.graph)
			};
		}
		case "removeSelection": {
			const next = commit(state, removeFromGraph(state.graph, state.selection.nodes, state.selection.edges));
			return {
				...next,
				selection: pruneSelection(next.selection, next.graph)
			};
		}
		case "updateNode": {
			const graph = {
				...state.graph,
				nodes: state.graph.nodes.map((n) => n.id === action.id ? action.update(n) : n)
			};
			return action.history === false ? {
				...state,
				graph
			} : commit(state, graph);
		}
		case "updateEdge": {
			const graph = {
				...state.graph,
				edges: state.graph.edges.map((e) => e.id === action.id ? action.update(e) : e)
			};
			return action.history === false ? {
				...state,
				graph
			} : commit(state, graph);
		}
		case "setGraph": {
			const next = action.history === false ? {
				...state,
				graph: action.graph
			} : commit(state, action.graph);
			return {
				...next,
				selection: pruneSelection(next.selection, next.graph),
				...action.viewport ? { viewport: action.viewport } : {}
			};
		}
		case "measure": return {
			...state,
			sizes: {
				...state.sizes,
				...action.sizes
			}
		};
		case "undo": {
			const prev = state.past[state.past.length - 1];
			if (!prev) return state;
			return {
				...state,
				graph: prev,
				past: state.past.slice(0, -1),
				future: [state.graph, ...state.future],
				selection: pruneSelection(state.selection, prev)
			};
		}
		case "redo": {
			const next = state.future[0];
			if (!next) return state;
			return {
				...state,
				graph: next,
				past: [...state.past, state.graph],
				future: state.future.slice(1),
				selection: pruneSelection(state.selection, next)
			};
		}
	}
}
//#endregion
export { SELECT_MODES, createFlowState, flowReducer, removeFromGraph };
