"use client";
import { readableTextOn } from "../core/model.js";
import { useSelectors } from "../react/index.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/selection.tsx
/** Outline an item that other clients have selected, with their names. */
function SelectionMark({ surface, id, children, className, classNames, renderBadge, hideNames = false }) {
	const selectors = useSelectors(surface, id);
	const first = selectors[0];
	const style = first ? { outlineColor: first.user.color } : void 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-peer-selected": first ? "" : void 0,
		className: cn("relative rounded-[inherit]", first && "outline-2 outline-offset-1", className, classNames?.root),
		style,
		children: [children, first && !hideNames ? /* @__PURE__ */ jsx("div", {
			className: cn("pointer-events-none absolute -top-2 right-1 z-10 flex gap-0.5", classNames?.badges),
			children: selectors.map((peer) => renderBadge ? /* @__PURE__ */ jsx("span", { children: renderBadge(peer) }, peer.clientId) : /* @__PURE__ */ jsx("span", {
				className: cn("rounded px-1 text-[10px] leading-4 font-medium shadow-sm", classNames?.badge),
				style: {
					backgroundColor: peer.user.color,
					color: readableTextOn(peer.user.color)
				},
				children: peer.user.name
			}, peer.clientId))
		}) : null]
	});
}
/** A coloured frame and pill over a surface while following someone. Place it inside the surface's positioned container. */
function FollowBanner({ following, onStop, renderLabel, stopLabel = "Stop", className, classNames }) {
	if (!following) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-following": following.user.name,
		className: cn("pointer-events-none absolute inset-0 z-30 rounded-[inherit] border-2", className, classNames?.root),
		style: { borderColor: following.user.color },
		children: /* @__PURE__ */ jsxs("div", {
			className: cn("pointer-events-auto absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-b-md px-2 py-0.5 text-[11px] font-medium shadow-sm", classNames?.pill),
			style: {
				backgroundColor: following.user.color,
				color: readableTextOn(following.user.color)
			},
			children: [/* @__PURE__ */ jsx("span", {
				role: "status",
				className: classNames?.label,
				children: renderLabel ? renderLabel(following) : `Following ${following.user.name}`
			}), /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onStop,
				className: cn("rounded px-1 underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none", classNames?.stop),
				children: stopLabel
			})]
		})
	});
}
//#endregion
export { FollowBanner, SelectionMark };
