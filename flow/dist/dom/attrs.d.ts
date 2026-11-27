//#region src/dom/attrs.d.ts
/** The data attribute names the canvas parts write and the pointer engine reads; mark custom parts with them. */
export declare const FLOW_ATTR: {
  /** The pane (the element that receives every pointer and key event). */
  readonly pane: "data-flow-pane";
  /** A node wrapper; the value is the node id. */
  readonly node: "data-flow-node";
  /** A port dot inside a node wrapper; the value is the port id. */
  readonly port: "data-flow-port";
  /** An edge hit area or label; the value is the edge id. */
  readonly edge: "data-flow-edge";
  /** Overlay chrome (panels, controls, minimap) the engine leaves alone. */
  readonly ui: "data-flow-ui";
  /** Inside a node: presses here never start a node drag. The dnd kit's attribute, so one marker works for both kits. */
  readonly noDrag: "data-dnd-no-drag";
};
//#endregion