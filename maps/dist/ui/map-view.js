"use client";
import { MapRoot, useMapContext } from "../react/map-root.js";
import { MapPopup, useMapActions } from "../react/parts.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Compass, Loader2, Minus, Plus, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/map-view.tsx
/** Tailwind for the engine's own chrome (attribution, canvas focus ring), so it matches light and dark. */
const MAP_CHROME_CLASS = /* @__PURE__ */ cn("bg-muted text-[13px]", "[&_.maplibregl-canvas]:outline-none [&_.maplibregl-canvas:focus-visible]:ring-2 [&_.maplibregl-canvas:focus-visible]:ring-ring [&_.maplibregl-canvas:focus-visible]:ring-inset", "[&_.maplibregl-ctrl-attrib]:!bg-background/80 [&_.maplibregl-ctrl-attrib]:text-[10px] [&_.maplibregl-ctrl-attrib]:text-muted-foreground [&_.maplibregl-ctrl-attrib_*]:!text-muted-foreground", "dark:[&_.maplibregl-ctrl-attrib-button]:invert");
function MapStatusOverlay({ status }) {
	if (status === "loading") return /* @__PURE__ */ jsxs("div", {
		className: "absolute inset-0 grid animate-pulse place-items-center bg-muted",
		"data-dk-map-loading": "",
		children: [/* @__PURE__ */ jsx(Loader2, {
			"aria-hidden": true,
			className: "size-4 animate-spin text-muted-foreground"
		}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: "Loading map"
		})]
	});
	return /* @__PURE__ */ jsx("div", {
		className: "absolute inset-0 grid place-items-center bg-muted p-4 text-center text-[12px] text-muted-foreground",
		children: status === "unsupported" ? "Maps need WebGL, which this browser has switched off." : "The map could not load. Check the connection and reload."
	});
}
/** The ready-made map: `MapRoot` + `MapControls` + a loading state, themed for light and dark. */
function MapView({ controls = true, className, children, fallback, ...root }) {
	return /* @__PURE__ */ jsxs(MapRoot, {
		...root,
		className: cn("isolate rounded-lg border", MAP_CHROME_CLASS, className),
		fallback: fallback ?? ((s) => /* @__PURE__ */ jsx(MapStatusOverlay, { status: s })),
		children: [children, controls ? /* @__PURE__ */ jsx(MapControls, { className: "absolute top-2 right-2 z-[2]" }) : null]
	});
}
const controlBtn = "grid size-7 place-items-center text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40";
const ALL_CONTROLS = [
	"zoom-in",
	"zoom-out",
	"reset-north"
];
/** Zoom in / out and reset north, stacked like a native map control. Built on `useMapActions`. */
function MapControls({ buttons = ALL_CONTROLS, extra, className, classNames }) {
	const { status } = useMapContext();
	const a = useMapActions();
	const off = status !== "ready";
	const spec = {
		"zoom-in": {
			label: "Zoom in",
			run: a.zoomIn,
			icon: /* @__PURE__ */ jsx(Plus, { className: "size-3.5" })
		},
		"zoom-out": {
			label: "Zoom out",
			run: a.zoomOut,
			icon: /* @__PURE__ */ jsx(Minus, { className: "size-3.5" })
		},
		"reset-north": {
			label: "Reset north",
			run: a.resetNorth,
			icon: /* @__PURE__ */ jsx(Compass, { className: "size-3.5" })
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col overflow-hidden rounded-md border bg-background/95 shadow-sm backdrop-blur [&>*+*]:border-t", className, classNames?.root),
		role: "group",
		"aria-label": "Map controls",
		"data-state": status,
		children: [buttons.map((b) => /* @__PURE__ */ jsx(IconName, {
			label: spec[b].label,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: cn(controlBtn, classNames?.button),
				onClick: spec[b].run,
				disabled: off,
				"aria-label": spec[b].label,
				"data-control": b,
				children: spec[b].icon
			})
		}, b)), extra]
	});
}
const PIN_FILL = {
	primary: "text-blue-600",
	neutral: "text-zinc-700 dark:text-zinc-300",
	success: "text-emerald-600",
	warning: "text-amber-500",
	danger: "text-rose-600",
	violet: "text-violet-600"
};
/** A teardrop pin (tip at the bottom, so use the marker's default `bottom` anchor). Grows and lifts when selected. */
function MapPin$1({ tone = "primary", label, selected = false, onClick, onHover, children, className }) {
	const body = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 28 36",
		className: cn("size-full drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]", PIN_FILL[tone]),
		"aria-hidden": true,
		children: /* @__PURE__ */ jsx("path", {
			d: "M14 35c-1-3.6-3.4-6.6-6.1-9.5C4.6 22 1 18.6 1 13.6 1 6.6 6.8 1 14 1s13 5.6 13 12.6c0 5-3.6 8.4-6.9 11.9-2.7 2.9-5.1 5.9-6.1 9.5Z",
			fill: "currentColor",
			stroke: "white",
			strokeWidth: "1.6"
		})
	}), /* @__PURE__ */ jsx("span", {
		className: "absolute inset-x-0 top-[3px] grid h-[22px] place-items-center text-[11px] leading-none font-semibold text-white tabular-nums",
		children: children ?? /* @__PURE__ */ jsx("span", { className: "size-2 rounded-full bg-white" })
	})] });
	const cls = cn("relative block h-9 w-7 origin-bottom transition-transform duration-150", selected && "scale-125", className);
	if (!onClick) return /* @__PURE__ */ jsx("span", {
		role: "img",
		"aria-label": label,
		className: cls,
		"data-selected": selected ? "" : void 0,
		children: body
	});
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": label,
			"aria-pressed": selected,
			onClick,
			onMouseEnter: () => onHover?.(true),
			onMouseLeave: () => onHover?.(false),
			onFocus: () => onHover?.(true),
			onBlur: () => onHover?.(false),
			"data-selected": selected ? "" : void 0,
			className: cn(cls, "cursor-pointer rounded-sm hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[selected]:hover:scale-125"),
			children: body
		})
	});
}
/** Bubble diameter in px: grows with the log of the count so 5 and 500 both read. */
function clusterSize(count) {
	return Math.round(28 + Math.min(24, Math.log2(Math.max(1, count)) * 4));
}
/** A counted cluster bubble; clicking zooms in (pass the cluster render context's `expand`). */
function ClusterBubble({ count, onClick, tone = "primary", className }) {
	const size = clusterSize(count);
	return /* @__PURE__ */ jsx(IconName, {
		label: `${count} places, zoom in`,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick,
			"aria-label": `${count} places here, zoom in`,
			style: {
				width: size,
				height: size
			},
			className: cn("grid cursor-pointer place-items-center rounded-full border-2 border-white bg-current text-[11px] font-semibold tabular-nums shadow-[0_0_0_4px_color-mix(in_oklab,currentColor_25%,transparent),0_1px_3px_rgb(0_0_0/0.3)] transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", PIN_FILL[tone], className),
			children: /* @__PURE__ */ jsx("span", {
				className: "text-white",
				children: count
			})
		})
	});
}
/** A compact card popup with a title and a close button, built on `MapPopup` (the overlay kit supplies the panel chrome; `className` / `classNames.root` merge over it). */
function MapPopupCard({ title, children, className, classNames, onClose, ...popup }) {
	return /* @__PURE__ */ jsxs(MapPopup, {
		...popup,
		label: title,
		onClose,
		className: cn("relative w-60 gap-0 rounded-lg p-2.5", className, classNames?.root),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-2",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					render: /* @__PURE__ */ jsx("div", {}),
					className: cn("flex-1 font-medium", classNames?.title),
					children: title
				}), onClose ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close",
					className: cn("-m-1 grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", classNames?.close),
					children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
				}) : null]
			}),
			children ? /* @__PURE__ */ jsx("div", {
				className: cn("mt-1 text-muted-foreground", classNames?.body),
				children
			}) : null,
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "absolute -bottom-[5px] left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-r border-b bg-popover"
			})
		]
	});
}
//#endregion
export { ClusterBubble, MAP_CHROME_CLASS, MapControls, MapPin$1 as MapPin, MapPopupCard, MapView, clusterSize };
