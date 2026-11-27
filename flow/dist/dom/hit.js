import { FLOW_ATTR } from "./attrs.js";
import { pressHitsInteractive } from "@kitora/dnd";
//#region src/dom/hit.ts
/** The element and its ancestors, innermost first: the press path `pressHitsInteractive` walks. */
function ancestors(el) {
	const out = [];
	for (let at = el; at; at = at.parentElement) out.push(at);
	return out;
}
/** Classifies an event target; anything outside a node, port, edge or overlay is the pane. */
function flowHit(target) {
	const el = target instanceof Element ? target : null;
	if (!el) return { type: "pane" };
	if (el.closest(`[${FLOW_ATTR.ui}]`)) return { type: "ui" };
	const nodeEl = el.closest(`[${FLOW_ATTR.node}]`);
	const portEl = el.closest(`[${FLOW_ATTR.port}]`);
	const node = nodeEl?.getAttribute(FLOW_ATTR.node) ?? "";
	if (nodeEl && portEl) return {
		type: "port",
		node,
		port: portEl.getAttribute(FLOW_ATTR.port) ?? ""
	};
	if (nodeEl) return {
		type: "node",
		node,
		element: nodeEl,
		onControl: pressHitsInteractive(ancestors(el), nodeEl)
	};
	const edgeEl = el.closest(`[${FLOW_ATTR.edge}]`);
	if (edgeEl) return {
		type: "edge",
		edge: edgeEl.getAttribute(FLOW_ATTR.edge) ?? ""
	};
	return { type: "pane" };
}
/** The node id of the closest node wrapper around a target, if any. */
function nodeIdAt(target) {
	return (target instanceof Element ? target.closest(`[${FLOW_ATTR.node}]`) : null)?.getAttribute(FLOW_ATTR.node) ?? void 0;
}
//#endregion
export { flowHit, nodeIdAt };
