import { NO_DRAG_ATTR } from "@kitora/dnd";
//#region src/dom/attrs.ts
/** The data attribute names the canvas parts write and the pointer engine reads; mark custom parts with them. */
const FLOW_ATTR = {
	/** The pane (the element that receives every pointer and key event). */
	pane: "data-flow-pane",
	/** A node wrapper; the value is the node id. */
	node: "data-flow-node",
	/** A port dot inside a node wrapper; the value is the port id. */
	port: "data-flow-port",
	/** An edge hit area or label; the value is the edge id. */
	edge: "data-flow-edge",
	/** Overlay chrome (panels, controls, minimap) the engine leaves alone. */
	ui: "data-flow-ui",
	/** Inside a node: presses here never start a node drag. The dnd kit's attribute, so one marker works for both kits. */
	noDrag: NO_DRAG_ATTR
};
//#endregion
export { FLOW_ATTR };
