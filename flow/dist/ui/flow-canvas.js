"use client";
import { Flow, nodeLabel } from "../react/parts.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/flow-canvas.tsx
/** Every styled piece of the preset, for `classNames`. */
const FLOW_CANVAS_PARTS = [
	"pane",
	"background",
	"viewport",
	"edge",
	"edgePath",
	"edgeLabel",
	"connection",
	"guide",
	"node",
	"port",
	"marquee"
];
/** Class for a moving dash on an edge stroke; `edgeClassName` can return it for edges that are live right now. */
const FLOW_DASH_CLASS = "dk-flow-dash";
/** Keyframes Tailwind cannot express inline: the moving dash on animated edges. */
const FLOW_CSS = `@keyframes dk-flow-dash{to{stroke-dashoffset:-18}}.dk-flow-dash{stroke-dasharray:6 3;animation:dk-flow-dash .7s linear infinite}@media (prefers-reduced-motion:reduce){.dk-flow-dash{animation:none}}`;
/** The preset's look, one entry per part. */
const FLOW_CANVAS_CLASSES = {
	pane: "h-full w-full bg-background text-[13px] outline-none [--flow-grid:color-mix(in_oklab,var(--muted-foreground)_32%,transparent)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
	background: "",
	viewport: "",
	edge: "cursor-pointer",
	edgePath: "stroke-muted-foreground/60 stroke-[1.5] group-data-[selected]/edge:stroke-primary group-data-[selected]/edge:stroke-[2.25]",
	edgeLabel: "cursor-pointer rounded border bg-background px-1.5 py-px text-[11px] whitespace-nowrap text-muted-foreground shadow-xs data-[selected]:border-primary data-[selected]:text-foreground",
	connection: "stroke-primary stroke-[1.75] data-[invalid]:stroke-destructive",
	guide: "stroke-pink-500",
	node: "rounded-md outline-none cursor-grab not-data-[locked]:active:cursor-grabbing data-[locked]:cursor-default focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
	port: /* @__PURE__ */ cn("size-2.5 rounded-full border-[1.5px] border-muted-foreground/70 bg-background transition-[scale,background-color] duration-100", "data-[interactive]:cursor-crosshair data-[interactive]:hover:scale-150 data-[interactive]:hover:border-primary data-[interactive]:hover:bg-primary", "data-[candidate=true]:scale-125 data-[candidate=true]:border-primary data-[candidate=false]:opacity-30", "data-[source]:scale-150 data-[source]:border-primary data-[source]:bg-primary data-[target]:data-[candidate=true]:scale-150 data-[target]:data-[candidate=true]:bg-primary"),
	marquee: "rounded-sm border border-primary/70 bg-primary/10"
};
function DefaultNode({ node, selected }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("min-w-28 rounded-md border bg-card px-3 py-2 text-[13px] shadow-sm", selected && "border-primary ring-2 ring-primary/30"),
		children: nodeLabel(node)
	});
}
const part = (name, classNames) => cn(FLOW_CANVAS_CLASSES[name], classNames?.[name]);
/** The styled canvas. Overlays (FlowControls, MiniMap, FlowPanel) go in `children`. */
function FlowCanvas({ renderNode, portClassName, edgeClassName, background = "dots", backgroundGap = 20, className, classNames, children, ...options }) {
	return /* @__PURE__ */ jsxs(Flow.Root, {
		...options,
		className: cn(part("pane", classNames), className),
		children: [
			/* @__PURE__ */ jsx("style", { children: FLOW_CSS }),
			/* @__PURE__ */ jsx(Flow.Background, {
				variant: background,
				gap: backgroundGap,
				className: part("background", classNames)
			}),
			/* @__PURE__ */ jsxs(Flow.Viewport, {
				className: part("viewport", classNames),
				children: [
					/* @__PURE__ */ jsx(Flow.Edges, {
						classNames: {
							edge: cn("group/edge", part("edge", classNames)),
							marker: "fill-muted-foreground/70",
							markerSelected: "fill-primary"
						},
						pathClassName: (edge) => cn(part("edgePath", classNames), edge.animated && "dk-flow-dash", edgeClassName?.(edge))
					}),
					/* @__PURE__ */ jsx(Flow.ConnectionLine, { className: part("connection", classNames) }),
					/* @__PURE__ */ jsx(Flow.Guides, { className: part("guide", classNames) }),
					/* @__PURE__ */ jsx(Flow.EdgeLabels, { className: part("edgeLabel", classNames) }),
					/* @__PURE__ */ jsx(Flow.Nodes, {
						render: renderNode ?? ((p) => /* @__PURE__ */ jsx(DefaultNode, {
							node: p.node,
							selected: p.selected,
							focused: p.focused
						})),
						classNames: { node: part("node", classNames) },
						portClassName: (port, node) => cn(part("port", classNames), portClassName?.(port, node))
					}),
					/* @__PURE__ */ jsx(Flow.Marquee, { className: part("marquee", classNames) })
				]
			}),
			/* @__PURE__ */ jsx(Flow.Announcer, {}),
			children
		]
	});
}
//#endregion
export { FLOW_CANVAS_CLASSES, FLOW_CANVAS_PARTS, FLOW_DASH_CLASS, FlowCanvas };
