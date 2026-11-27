"use client";
import { portOffset, portSide } from "../core/geometry.js";
import { FLOW_ATTR } from "../dom/attrs.js";
import { FlowContext } from "./use-flow.js";
import { FlowCanvasContext, provideEngine, useFlowCanvas, useFlowCanvasEngine } from "./canvas-engine.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/parts.tsx
/** Joins class names, skipping empty ones (the parts stay free of any styling library). */
function cx(...parts) {
	const joined = parts.filter(Boolean).join(" ");
	return joined === "" ? void 0 : joined;
}
/** The pane: owns pointer, wheel and key input, and provides the engine to every part inside it. */
function Root({ className, style, children, ...options }) {
	const engine = useFlowCanvas(options);
	return /* @__PURE__ */ jsx(FlowContext.Provider, {
		value: engine.flow,
		children: /* @__PURE__ */ jsx(FlowCanvasContext.Provider, {
			value: provideEngine(engine),
			children: /* @__PURE__ */ jsx("div", {
				...engine.paneProps,
				className,
				style: {
					position: "relative",
					overflow: "hidden",
					touchAction: "none",
					userSelect: "none",
					...style
				},
				children
			})
		})
	});
}
/** Grid patterns the canvas background can draw. */
const BACKGROUNDS = [
	"dots",
	"lines",
	"none"
];
/** The dot or line grid behind the graph, moving with pan and zoom. */
function Background({ variant = "dots", gap = 20, color = "var(--flow-grid, currentColor)", className }) {
	const { flow } = useFlowCanvasEngine();
	const { x, y, zoom } = flow.state.viewport;
	if (variant === "none") return null;
	const size = gap * zoom;
	const image = variant === "dots" ? `radial-gradient(circle, ${color} 1px, transparent 1.2px)` : `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`;
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": "true",
		"data-flow-background": variant,
		className,
		style: {
			position: "absolute",
			inset: 0,
			pointerEvents: "none",
			backgroundImage: image,
			backgroundSize: `${size}px ${size}px`,
			backgroundPosition: `${x}px ${y}px`
		}
	});
}
/** The transformed layer: everything inside is in flow units. */
function Viewport({ className, children }) {
	const { flow } = useFlowCanvasEngine();
	const { x, y, zoom } = flow.state.viewport;
	return /* @__PURE__ */ jsx("div", {
		"data-flow-viewport": "",
		className,
		style: {
			position: "absolute",
			top: 0,
			left: 0,
			transformOrigin: "0 0",
			transform: `translate(${x}px, ${y}px) scale(${zoom})`
		},
		children
	});
}
/** An SVG layer at the flow origin that draws outside its 1×1 box. */
function SvgLayer({ className, children }) {
	return /* @__PURE__ */ jsx("svg", {
		"aria-hidden": "true",
		width: 1,
		height: 1,
		className,
		style: {
			position: "absolute",
			top: 0,
			left: 0,
			overflow: "visible",
			pointerEvents: "none"
		},
		children
	});
}
/** Every edge as an SVG path; each `<g>` carries `data-flow-edge`, `data-selected` and `data-animated`. */
function Edges({ className, classNames, pathClassName, renderEdge, hitWidth = 14 }) {
	const engine = useFlowCanvasEngine();
	const marker = (suffix) => `${engine.idPrefix}-${suffix}`;
	return /* @__PURE__ */ jsxs(SvgLayer, {
		className,
		children: [/* @__PURE__ */ jsx("defs", { children: ["a", "s"].map((suffix) => /* @__PURE__ */ jsx("marker", {
			id: marker(suffix),
			viewBox: "0 0 10 10",
			refX: "14",
			refY: "5",
			markerWidth: "7",
			markerHeight: "7",
			orient: "auto-start-reverse",
			children: /* @__PURE__ */ jsx("path", {
				d: "M0,1 L9,5 L0,9 z",
				className: suffix === "s" ? classNames?.markerSelected : classNames?.marker
			})
		}, suffix)) }), engine.flow.state.graph.edges.map((edge) => {
			const geometry = engine.edgeGeometry(edge);
			if (!geometry) return null;
			const selected = engine.selectedEdges.has(edge.id);
			const props = {
				edge,
				path: geometry.path,
				selected,
				markerEnd: `url(#${marker(selected ? "s" : "a")})`
			};
			return /* @__PURE__ */ jsx("g", {
				[FLOW_ATTR.edge]: edge.id,
				"data-selected": selected || void 0,
				"data-animated": edge.animated || void 0,
				className: classNames?.edge,
				style: { pointerEvents: "auto" },
				children: renderEdge ? renderEdge(props) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", {
					d: geometry.path.d,
					fill: "none",
					stroke: "transparent",
					strokeWidth: hitWidth,
					className: classNames?.hitArea
				}), /* @__PURE__ */ jsx("path", {
					d: geometry.path.d,
					fill: "none",
					markerEnd: props.markerEnd,
					className: cx(classNames?.path, pathClassName?.(edge, selected))
				})] })
			}, edge.id);
		})]
	});
}
/** The connection being dragged from a port; `data-invalid` when its snapped target refuses it. */
function ConnectionLine({ className, render }) {
	const connection = useFlowCanvasEngine().connection();
	if (!connection) return null;
	return /* @__PURE__ */ jsx(SvgLayer, { children: render ? render(connection) : /* @__PURE__ */ jsx("path", {
		d: connection.d,
		fill: "none",
		strokeDasharray: "5 4",
		"data-invalid": connection.invalid || void 0,
		className
	}) });
}
/** Alignment guides while a node is dragged without a grid; one screen pixel wide at any zoom. */
function Guides({ className }) {
	const { preview, flow } = useFlowCanvasEngine();
	const guides = preview.guides;
	if (!guides || guides.length === 0) return null;
	const width = 1 / flow.state.viewport.zoom;
	return /* @__PURE__ */ jsx(SvgLayer, { children: guides.map((g, i) => g.axis === "x" ? /* @__PURE__ */ jsx("line", {
		x1: g.x,
		x2: g.x,
		y1: g.from - 12,
		y2: g.to + 12,
		strokeWidth: width,
		className
	}, i) : /* @__PURE__ */ jsx("line", {
		y1: g.y,
		y2: g.y,
		x1: g.from - 12,
		x2: g.to + 12,
		strokeWidth: width,
		className
	}, i)) });
}
/** Labels at each labelled edge's midpoint; clicking one selects the edge. */
function EdgeLabels({ className, render }) {
	const engine = useFlowCanvasEngine();
	return /* @__PURE__ */ jsx(Fragment, { children: engine.flow.state.graph.edges.map((edge) => {
		if (!edge.label) return null;
		const geometry = engine.edgeGeometry(edge);
		if (!geometry) return null;
		const selected = engine.selectedEdges.has(edge.id);
		return /* @__PURE__ */ jsx("div", {
			[FLOW_ATTR.edge]: edge.id,
			"data-edge-label": "",
			"data-selected": selected || void 0,
			className,
			style: {
				position: "absolute",
				left: geometry.path.label.x,
				top: geometry.path.label.y,
				transform: "translate(-50%, -50%)"
			},
			children: render ? render({
				edge,
				selected
			}) : edge.label
		}, edge.id);
	}) });
}
/** Default body when no `render` is given. */
function nodeLabel(node) {
	const data = node.data;
	if (typeof data === "object" && data !== null && "label" in data && typeof data.label === "string") return data.label;
	return node.id;
}
/** Where a port sits on its node, as CSS percentages of the wrapper. */
function portStyle(node, port) {
	const t = `${portOffset(node, port) * 100}%`;
	return {
		position: "absolute",
		zIndex: 1,
		transform: "translate(-50%, -50%)",
		...{
			left: {
				left: "0%",
				top: t
			},
			right: {
				left: "100%",
				top: t
			},
			top: {
				left: t,
				top: "0%"
			},
			bottom: {
				left: t,
				top: "100%"
			}
		}[portSide(port)]
	};
}
/**
* Every node as a focusable wrapper (`data-flow-node`, `data-selected`, `data-focused`,
* `data-locked`) with its body and port dots (`data-flow-port`, `data-port-kind`,
* `data-port-side`, `data-source`, `data-target`, `data-candidate`).
*/
function Nodes({ render, classNames, nodeClassName, portClassName, renderPort }) {
	const engine = useFlowCanvasEngine();
	return /* @__PURE__ */ jsx(Fragment, { children: engine.flow.state.graph.nodes.map((node) => {
		const selected = engine.selectedNodes.has(node.id);
		const focused = engine.focusedId === node.id;
		return /* @__PURE__ */ jsxs("div", {
			ref: engine.nodeRef(node.id),
			[FLOW_ATTR.node]: node.id,
			"data-selected": selected || void 0,
			"data-focused": focused || void 0,
			"data-locked": node.locked || void 0,
			role: "group",
			"aria-roledescription": "node",
			"aria-label": `${nodeLabel(node)}${selected ? ", selected" : ""}`,
			tabIndex: focused ? 0 : -1,
			onFocus: (e) => {
				if (e.target === e.currentTarget) engine.focusNode(node.id);
			},
			className: cx(classNames?.node, nodeClassName?.(node, selected)),
			style: {
				position: "absolute",
				top: 0,
				left: 0,
				transform: `translate(${node.position.x}px, ${node.position.y}px)`,
				width: node.width,
				height: node.height
			},
			children: [render ? render({
				node,
				selected,
				focused
			}) : nodeLabel(node), (node.ports ?? []).map((port) => {
				const state = engine.portState(node, port);
				return /* @__PURE__ */ jsx("span", {
					[FLOW_ATTR.port]: port.id,
					"data-port-kind": port.kind,
					"data-port-side": portSide(port),
					"data-source": state.source || void 0,
					"data-target": state.target || void 0,
					"data-candidate": state.candidate === void 0 ? void 0 : String(state.candidate),
					"data-interactive": !engine.readOnly && !node.locked || void 0,
					title: port.label ?? port.id,
					role: "img",
					"aria-label": `${port.kind === "in" ? "Input" : "Output"} ${port.label ?? port.id}`,
					className: cx(classNames?.port, portClassName?.(port, node)),
					style: portStyle(node, port),
					children: renderPort?.({
						node,
						port,
						state
					})
				}, port.id);
			})]
		}, node.id);
	}) });
}
/** The marquee box while selecting by drag. */
function Marquee({ className }) {
	const rect = useFlowCanvasEngine().preview.marquee;
	if (!rect) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-flow-marquee": "",
		className,
		style: {
			position: "absolute",
			pointerEvents: "none",
			left: rect.x,
			top: rect.y,
			width: rect.width,
			height: rect.height
		}
	});
}
const VISUALLY_HIDDEN = {
	position: "absolute",
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0
};
/** The polite live region that reads out moves, connections, deletes and history. */
function Announcer({ className }) {
	const { announcement } = useFlowCanvasEngine();
	return /* @__PURE__ */ jsx("div", {
		"aria-live": "polite",
		className,
		style: className ? void 0 : VISUALLY_HIDDEN,
		children: announcement
	});
}
/** The compound canvas: `<Flow.Root>` with the layer parts inside. */
const Flow = {
	Root,
	Background,
	Viewport,
	Edges,
	ConnectionLine,
	Guides,
	EdgeLabels,
	Nodes,
	Marquee,
	Announcer
};
//#endregion
export { BACKGROUNDS, Flow, cx, nodeLabel };
