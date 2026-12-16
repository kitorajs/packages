"use client";
import { DataGridHint } from "../../ui/hint.js";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/layouts/media-grid/media-grid-actions.tsx
/**
* MediaGrid - Action overlay.
*
* Bottom-right hover-revealed icon row. Each `MediaGridAction` becomes
* a 28px round button. Hidden while in select mode so card body clicks
* land on the selection toggle instead of an action.
*
* Override via `options.ActionOverlay` to position differently, ship
* dropdown menus, etc.
*/
/**
* The media grid card's default action buttons, shown in the bottom-right corner on hover and hidden in select mode; replace it with `options.ActionOverlay`.
*/
function MediaGridActionOverlay({ row, actions, hidden }) {
	const visible = actions.filter((a) => !a.hidden?.(row));
	if (visible.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("pointer-events-none absolute bottom-2 end-2 z-10 flex items-center gap-1 opacity-0 transition-opacity", "group-hover/mgcard:opacity-100 group-focus-within/mgcard:opacity-100", hidden && "invisible"),
		children: visible.map((a) => /* @__PURE__ */ jsx(DataGridHint, {
			label: a.label,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": a.label,
				onClick: (e) => {
					e.stopPropagation();
					a.onClick(row);
				},
				onMouseDown: (e) => e.stopPropagation(),
				className: "pointer-events-auto grid size-7 place-items-center rounded-full bg-background/85 text-foreground backdrop-blur transition-colors hover:bg-background",
				children: /* @__PURE__ */ jsx(a.Icon, { size: 14 })
			})
		}, a.id))
	});
}
//#endregion
export { MediaGridActionOverlay };
