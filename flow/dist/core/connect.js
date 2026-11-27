//#region src/core/connect.ts
/** Why a connection was refused; `ok` when it was not. */
const CONNECT_REASONS = [
	"ok",
	"missing",
	"same-node",
	"direction",
	"duplicate",
	"type",
	"full",
	"locked",
	"custom"
];
/** The port with id `portId` on `node`, or undefined when the node or port does not exist. */
function findPort(node, portId) {
	return node?.ports?.find((p) => p.id === portId);
}
/** Orders a drag that may have started on either end into out → in; undefined when both ends are the same kind. */
function orient(a, b, graph) {
	const pa = findPort(graph.nodes.find((n) => n.id === a.node), a.port);
	const pb = findPort(graph.nodes.find((n) => n.id === b.node), b.port);
	if (!pa || !pb || pa.kind === pb.kind) return void 0;
	return pa.kind === "out" ? {
		source: a,
		target: b
	} : {
		source: b,
		target: a
	};
}
/** Checks the built-in rules (existence, lock, self loop, direction, duplicate, data type, capacity), then `validate`; returns `ok` or why the edge is refused. */
function canConnect(source, target, graph, validate) {
	const sn = graph.nodes.find((n) => n.id === source.node);
	const tn = graph.nodes.find((n) => n.id === target.node);
	const sp = findPort(sn, source.port);
	const tp = findPort(tn, target.port);
	if (!sn || !tn || !sp || !tp) return "missing";
	if (sn.locked || tn.locked) return "locked";
	if (sn.id === tn.id) return "same-node";
	if (sp.kind !== "out" || tp.kind !== "in") return "direction";
	if (graph.edges.some((e) => e.source === sn.id && e.sourcePort === sp.id && e.target === tn.id && e.targetPort === tp.id)) return "duplicate";
	if (sp.dataType && tp.dataType && sp.dataType !== tp.dataType) return "type";
	const used = (node, port) => graph.edges.filter((e) => e.source === node && e.sourcePort === port || e.target === node && e.targetPort === port).length;
	if (sp.max !== void 0 && used(sn.id, sp.id) >= sp.max || tp.max !== void 0 && used(tn.id, tp.id) >= tp.max) return "full";
	if (validate && !validate(source, target, graph)) return "custom";
	return "ok";
}
/** The id a new edge between two ports gets; unique against `taken`. */
function edgeId(source, target, taken) {
	return uniqueId(`e-${source.node}.${source.port}-${target.node}.${target.port}`, taken);
}
/** The edge from `source` to `target`, with an id unique against `taken` and the `kind` when given. */
function makeEdge(source, target, taken, kind) {
	return {
		id: edgeId(source, target, taken),
		source: source.node,
		sourcePort: source.port,
		target: target.node,
		targetPort: target.port,
		...kind ? { kind } : {}
	};
}
/** `base` if free, else `base-2`, `base-3`, … */
function uniqueId(base, taken) {
	if (!taken.has(base)) return base;
	for (let i = 2;; i++) {
		const id = `${base}-${i}`;
		if (!taken.has(id)) return id;
	}
}
//#endregion
export { CONNECT_REASONS, canConnect, edgeId, findPort, makeEdge, orient, uniqueId };
