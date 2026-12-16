"use client";
import { ZOOM_STEP } from "../core/viewport.js";
import { useFlowView } from "../react/use-flow.js";
import { FLOW_UI_PROPS } from "../react/canvas-engine.js";
import { useMiniMap } from "../react/use-minimap.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Maximize, Minus, Plus, Redo2, Undo2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/panel.tsx
/** Where an overlay panel can be pinned on the canvas. */
const PANEL_POSITIONS = [
	"top-left",
	"top-center",
	"top-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
];
const POSITION_CLASS = {
	"top-left": "top-2 left-2",
	"top-center": "top-2 left-1/2 -translate-x-1/2",
	"top-right": "top-2 right-2",
	"bottom-left": "bottom-2 left-2",
	"bottom-center": "bottom-2 left-1/2 -translate-x-1/2",
	"bottom-right": "bottom-2 right-2"
};
/** A box pinned to a corner or edge of the canvas. */
function FlowPanel({ position = "top-left", className, children }) {
	return /* @__PURE__ */ jsx("div", {
		...FLOW_UI_PROPS,
		className: cn("absolute z-20", POSITION_CLASS[position], className),
		onPointerDown: (e) => e.stopPropagation(),
		children
	});
}
/** The panel surface every overlay shares. */
const PANEL_SURFACE = "rounded-lg border bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80";
/** Ways the `FlowControls` buttons can be laid out. */
const CONTROL_ORIENTATIONS = ["vertical", "horizontal"];
/** Zoom in, zoom out, the zoom level (click: 100%), fit view, and optionally undo / redo. */
function FlowControls({ position = "bottom-left", history = false, orientation = "vertical", className, classNames, children }) {
	const flow = useFlowView();
	const zoom = Math.round(flow.state.viewport.zoom * 100);
	return /* @__PURE__ */ jsx(FlowPanel, {
		position,
		className: classNames?.panel,
		children: /* @__PURE__ */ jsxs("div", {
			role: "toolbar",
			"aria-label": "Canvas controls",
			"aria-orientation": orientation,
			"data-orientation": orientation,
			className: cn(PANEL_SURFACE, "flex p-0.5", orientation === "vertical" ? "flex-col" : "flex-row items-center", classNames?.toolbar, className),
			children: [
				/* @__PURE__ */ jsx(IconName, {
					label: "Zoom in (+)",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "icon-sm",
						className: classNames?.button,
						"aria-label": "Zoom in",
						onClick: () => flow.zoomBy(ZOOM_STEP),
						disabled: flow.state.viewport.zoom >= flow.zoomLimits.maxZoom,
						children: /* @__PURE__ */ jsx(Plus, {})
					})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Zoom out (−)",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "icon-sm",
						className: classNames?.button,
						"aria-label": "Zoom out",
						onClick: () => flow.zoomBy(1 / ZOOM_STEP),
						disabled: flow.state.viewport.zoom <= flow.zoomLimits.minZoom,
						children: /* @__PURE__ */ jsx(Minus, {})
					})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Reset to 100% (⌘0)",
					hint: true,
					children: /* @__PURE__ */ jsxs(Button, {
						variant: "ghost",
						size: "sm",
						className: cn("h-6 px-1 font-mono text-[10px] tabular-nums text-muted-foreground", classNames?.zoom),
						"aria-label": `Zoom ${zoom}%, reset to 100%`,
						onClick: () => flow.zoomTo(1),
						children: [zoom, "%"]
					})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Fit view (F)",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "icon-sm",
						className: classNames?.button,
						"aria-label": "Fit view",
						onClick: () => flow.fitView(),
						children: /* @__PURE__ */ jsx(Maximize, {})
					})
				}),
				history && /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx("span", { className: cn("bg-border", orientation === "vertical" ? "mx-1 my-0.5 h-px" : "mx-0.5 h-4 w-px", classNames?.separator) }),
					/* @__PURE__ */ jsx(IconName, {
						label: "Undo (⌘Z)",
						children: /* @__PURE__ */ jsx(Button, {
							variant: "ghost",
							size: "icon-sm",
							className: classNames?.button,
							"aria-label": "Undo",
							onClick: () => flow.undo(),
							disabled: !flow.canUndo,
							children: /* @__PURE__ */ jsx(Undo2, {})
						})
					}),
					/* @__PURE__ */ jsx(IconName, {
						label: "Redo (⇧⌘Z)",
						children: /* @__PURE__ */ jsx(Button, {
							variant: "ghost",
							size: "icon-sm",
							className: classNames?.button,
							"aria-label": "Redo",
							onClick: () => flow.redo(),
							disabled: !flow.canRedo,
							children: /* @__PURE__ */ jsx(Redo2, {})
						})
					})
				] }),
				children
			]
		})
	});
}
/** The whole graph in miniature with the visible area outlined. Click or drag in it to move there. Built on `useMiniMap`. */
function MiniMap({ position = "bottom-right", width = 180, height = 120, nodeClassName, className, classNames }) {
	const map = useMiniMap({
		width,
		height
	});
	if (!map.visible) return null;
	const { view } = map;
	return /* @__PURE__ */ jsx(FlowPanel, {
		position,
		className: classNames?.panel,
		children: /* @__PURE__ */ jsxs("svg", {
			role: "img",
			"aria-label": `Minimap: ${map.nodes.length} nodes`,
			width,
			height,
			className: cn(PANEL_SURFACE, "block cursor-pointer", className),
			...map.handlers,
			children: [map.nodes.map(({ node, rect, selected }) => /* @__PURE__ */ jsx("rect", {
				"data-selected": selected || void 0,
				x: rect.x,
				y: rect.y,
				width: Math.max(2, rect.width),
				height: Math.max(2, rect.height),
				rx: 2,
				className: selected ? cn("fill-primary/70", classNames?.nodeSelected) : cn(nodeClassName?.(node) ?? "fill-muted-foreground/30", classNames?.node)
			}, node.id)), view && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", {
				fillRule: "evenodd",
				d: `M0,0 H${width} V${height} H0 Z M${view.x},${view.y} h${view.width} v${view.height} h${-view.width} Z`,
				className: cn("fill-foreground/[0.06] stroke-none", classNames?.mask)
			}), /* @__PURE__ */ jsx("rect", {
				x: view.x,
				y: view.y,
				width: view.width,
				height: view.height,
				rx: 2,
				fill: "none",
				strokeWidth: 1.25,
				className: cn("stroke-primary/70", classNames?.view)
			})] })]
		})
	});
}
//#endregion
export { CONTROL_ORIENTATIONS, FlowControls, FlowPanel, MiniMap, PANEL_POSITIONS, PANEL_SURFACE };
