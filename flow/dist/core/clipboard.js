import { uniqueId } from "./connect.js";
//#region src/core/clipboard.ts
/** How far each paste is offset from the copied position, in flow units. */
const PASTE_OFFSET = 32;
/** The selected nodes and only the edges with both ends among them, as a graph to keep as the clipboard. */
function copySelection(graph, selection) {
	const ids = new Set(selection.nodes);
	return {
		nodes: graph.nodes.filter((n) => ids.has(n.id)),
		edges: graph.edges.filter((e) => ids.has(e.source) && ids.has(e.target))
	};
}
/** The clip with fresh ids (unique against `into`), shifted by `offset`; the result is ready to append. */
function prepareClip(clip, into, offset) {
	const taken = /* @__PURE__ */ new Set([...into.nodes.map((n) => n.id), ...into.edges.map((e) => e.id)]);
	const rename = /* @__PURE__ */ new Map();
	return {
		nodes: clip.nodes.map((n) => {
			const id = uniqueId(n.id, taken);
			taken.add(id);
			rename.set(n.id, id);
			return {
				...n,
				id,
				locked: false,
				position: {
					x: n.position.x + offset,
					y: n.position.y + offset
				}
			};
		}),
		edges: clip.edges.map((e) => {
			const id = uniqueId(e.id, taken);
			taken.add(id);
			return {
				...e,
				id,
				source: rename.get(e.source) ?? e.source,
				target: rename.get(e.target) ?? e.target
			};
		})
	};
}
/** The default clipboard: one clip held in memory, private to whoever created it. */
function memoryClipboard() {
	let clip = null;
	return {
		write(next) {
			clip = next;
		},
		read: () => clip
	};
}
//#endregion
export { PASTE_OFFSET, copySelection, memoryClipboard, prepareClip };
