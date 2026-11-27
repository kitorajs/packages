//#region src/core/model.ts
/** Which side of its node a port sits on; also the direction an edge leaves or enters it. */
const PORT_SIDES = [
	"left",
	"right",
	"top",
	"bottom"
];
/** `out` ports start edges, `in` ports end them; an edge always runs out → in. */
const PORT_KINDS = ["in", "out"];
/** How an edge is drawn. */
const EDGE_KINDS = [
	"bezier",
	"step",
	"straight"
];
/** A selection with nothing in it. */
const EMPTY_SELECTION = {
	nodes: [],
	edges: []
};
/** Size a node gets before it is measured, so layout and edges have something to work with. */
const DEFAULT_NODE_SIZE = {
	width: 168,
	height: 56
};
/** How many undo steps are kept; older ones are dropped first. */
const HISTORY_LIMIT = 100;
//#endregion
export { DEFAULT_NODE_SIZE, EDGE_KINDS, EMPTY_SELECTION, HISTORY_LIMIT, PORT_KINDS, PORT_SIDES };
