import { EDGE_KINDS, PORT_KINDS, PORT_SIDES } from "./model.js";
//#region src/core/serialize.ts
/** Current document version; bump it and add a migration when the shape changes. */
const FLOW_DOC_VERSION = 1;
/** Wraps a graph and an optional viewport in a versioned document. */
function toDocument(graph, viewport) {
	return {
		version: 1,
		graph,
		...viewport ? { viewport } : {}
	};
}
/** The graph and optional viewport as a pretty-printed JSON document. */
function stringifyFlow(graph, viewport) {
	return JSON.stringify(toDocument(graph, viewport), null, 2);
}
function isRecord(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function num(v) {
	return typeof v === "number" && Number.isFinite(v) ? v : void 0;
}
function str(v) {
	return typeof v === "string" ? v : void 0;
}
function oneOf(values, v) {
	return values.find((x) => x === v);
}
function parsePort(raw) {
	if (!isRecord(raw)) return void 0;
	const id = str(raw.id);
	const kind = oneOf(PORT_KINDS, raw.kind);
	if (!id || !kind) return void 0;
	const side = oneOf(PORT_SIDES, raw.side);
	const offset = num(raw.offset);
	const label = str(raw.label);
	const dataType = str(raw.dataType);
	const max = num(raw.max);
	return {
		id,
		kind,
		...side ? { side } : {},
		...offset !== void 0 ? { offset } : {},
		...label !== void 0 ? { label } : {},
		...dataType !== void 0 ? { dataType } : {},
		...max !== void 0 ? { max } : {}
	};
}
/** Parses and validates a JSON document; `parseData` checks each node's `data`. Returns the document or the first problem with its JSON path. */
function parseFlow(text, parseData) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch (error) {
		return {
			ok: false,
			error: `Not JSON: ${error instanceof Error ? error.message : String(error)}`
		};
	}
	return parseFlowValue(raw, parseData);
}
/** Validates an already-parsed value as a flow document, the same way `parseFlow` does. */
function parseFlowValue(raw, parseData) {
	if (!isRecord(raw)) return {
		ok: false,
		error: "$: expected an object"
	};
	if (raw.version !== 1) return {
		ok: false,
		error: `$.version: expected 1`
	};
	const g = raw.graph;
	if (!isRecord(g) || !Array.isArray(g.nodes) || !Array.isArray(g.edges)) return {
		ok: false,
		error: "$.graph: expected { nodes: [], edges: [] }"
	};
	const nodes = [];
	for (const [i, n] of g.nodes.entries()) {
		const at = `$.graph.nodes[${i}]`;
		if (!isRecord(n)) return {
			ok: false,
			error: `${at}: expected an object`
		};
		const id = str(n.id);
		const pos = isRecord(n.position) ? {
			x: num(n.position.x),
			y: num(n.position.y)
		} : void 0;
		if (!id) return {
			ok: false,
			error: `${at}.id: expected a string`
		};
		if (!pos || pos.x === void 0 || pos.y === void 0) return {
			ok: false,
			error: `${at}.position: expected { x, y } numbers`
		};
		const data = parseData(n.data);
		if (data === void 0) return {
			ok: false,
			error: `${at}.data: rejected by the data parser`
		};
		const ports = [];
		if (n.ports !== void 0) {
			if (!Array.isArray(n.ports)) return {
				ok: false,
				error: `${at}.ports: expected an array`
			};
			for (const [j, p] of n.ports.entries()) {
				const port = parsePort(p);
				if (!port) return {
					ok: false,
					error: `${at}.ports[${j}]: expected { id, kind: "in" | "out" }`
				};
				ports.push(port);
			}
		}
		const type = str(n.type);
		const width = num(n.width);
		const height = num(n.height);
		nodes.push({
			id,
			position: {
				x: pos.x,
				y: pos.y
			},
			data,
			...type !== void 0 ? { type } : {},
			...n.ports !== void 0 ? { ports } : {},
			...width !== void 0 ? { width } : {},
			...height !== void 0 ? { height } : {},
			...n.locked === true ? { locked: true } : {}
		});
	}
	const ids = new Set(nodes.map((n) => n.id));
	if (ids.size !== nodes.length) return {
		ok: false,
		error: "$.graph.nodes: duplicate node id"
	};
	const edges = [];
	for (const [i, e] of g.edges.entries()) {
		const at = `$.graph.edges[${i}]`;
		if (!isRecord(e)) return {
			ok: false,
			error: `${at}: expected an object`
		};
		const id = str(e.id);
		const source = str(e.source);
		const sourcePort = str(e.sourcePort);
		const target = str(e.target);
		const targetPort = str(e.targetPort);
		if (!id || !source || !sourcePort || !target || !targetPort) return {
			ok: false,
			error: `${at}: expected id, source, sourcePort, target, targetPort strings`
		};
		if (!ids.has(source) || !ids.has(target)) return {
			ok: false,
			error: `${at}: points at a node that does not exist`
		};
		const kind = oneOf(EDGE_KINDS, e.kind);
		const label = str(e.label);
		edges.push({
			id,
			source,
			sourcePort,
			target,
			targetPort,
			...kind ? { kind } : {},
			...label !== void 0 ? { label } : {},
			...e.animated === true ? { animated: true } : {}
		});
	}
	let viewport;
	if (isRecord(raw.viewport)) {
		const x = num(raw.viewport.x);
		const y = num(raw.viewport.y);
		const zoom = num(raw.viewport.zoom);
		if (x !== void 0 && y !== void 0 && zoom !== void 0 && zoom > 0) viewport = {
			x,
			y,
			zoom
		};
	}
	return {
		ok: true,
		doc: {
			version: 1,
			graph: {
				nodes,
				edges
			},
			...viewport ? { viewport } : {}
		}
	};
}
//#endregion
export { FLOW_DOC_VERSION, parseFlow, parseFlowValue, stringifyFlow, toDocument };
