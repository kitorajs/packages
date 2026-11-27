"use client";
import { PRESENCE_STATUSES, readableTextOn } from "../core/model.js";
import { useCursors } from "../react/index.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/cursors.tsx
/** The overlay that cursors are positioned in; never takes pointer input. */
function CursorLayer({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: cn("pointer-events-none absolute inset-0 z-20 overflow-hidden", className),
		children
	});
}
/** One pointer arrow with a name tag at (x, y) of the layer. */
function CursorPointer({ color, name, x, y, showName = true, dimmed = false, className, classNames }) {
	const style = { transform: `translate3d(${x}px, ${y}px, 0)` };
	return /* @__PURE__ */ jsxs("div", {
		"data-cursor": name,
		"data-dimmed": dimmed || void 0,
		className: cn("absolute top-0 left-0 transition-transform duration-75 ease-linear will-change-transform motion-reduce:transition-none", className),
		style,
		children: [/* @__PURE__ */ jsx("svg", {
			width: "16",
			height: "18",
			viewBox: "0 0 16 18",
			className: cn("drop-shadow-sm", dimmed && "opacity-40", classNames?.arrow),
			"aria-hidden": true,
			children: /* @__PURE__ */ jsx("path", {
				d: "M1 1 L1 15 L5 11 L8 17 L10.5 16 L7.6 10 L13 10 Z",
				fill: color,
				stroke: "white",
				strokeWidth: "1.2",
				strokeLinejoin: "round"
			})
		}), showName ? /* @__PURE__ */ jsx("span", {
			className: cn("absolute top-4 left-3 rounded-md px-1.5 py-px text-[11px] leading-4 font-medium whitespace-nowrap shadow-sm", classNames?.name),
			style: {
				backgroundColor: color,
				color: readableTextOn(color)
			},
			children: name
		}) : null]
	});
}
/** The preset: every other client's cursor on `surface`, in a {@link CursorLayer}. Place it inside the surface's positioned container. */
function LiveCursors({ surface, project, renderCursor, showNames = true, className, classNames }) {
	const cursors = useCursors(surface);
	return /* @__PURE__ */ jsx(CursorLayer, {
		className: cn(className, classNames?.layer),
		children: cursors.map((peer) => {
			if (!peer.cursor) return null;
			const at = project ? project(peer.cursor) : peer.cursor;
			return /* @__PURE__ */ jsx("span", { children: renderCursor ? renderCursor(peer, at) : /* @__PURE__ */ jsx(CursorPointer, {
				color: peer.user.color,
				name: peer.user.name,
				x: at.x,
				y: at.y,
				showName: showNames,
				dimmed: peer.status !== PRESENCE_STATUSES.active,
				className: classNames?.pointer,
				classNames: {
					arrow: classNames?.arrow,
					name: classNames?.name
				}
			}) }, peer.clientId);
		})
	});
}
//#endregion
export { CursorLayer, CursorPointer, LiveCursors };
