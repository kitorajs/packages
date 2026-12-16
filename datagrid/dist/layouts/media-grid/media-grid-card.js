"use client";
import { MediaGridThumb } from "./media-grid-thumb.js";
import { MediaGridCheckbox } from "./media-grid-checkbox.js";
import { MediaGridActionOverlay } from "./media-grid-actions.js";
import { MediaGridMeta } from "./media-grid-meta.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
//#region src/layouts/media-grid/media-grid-card.tsx
/**
* MediaGrid - Card.
*
* Composes: thumb + checkbox + action overlay + meta. Caller can
* override the entire card via `options.Card`, OR override individual
* pieces (`options.Thumb`, `options.Checkbox`, …) and keep the layout.
*
* Click semantics:
*
*   - outside select mode: body click → `onOpen`
*   - inside  select mode: body click → toggle selection
*   - cmd/ctrl-click: toggle selection (any time)
*   - shift-click: range select (any time) — emitted via `event.shiftKey`
*     so the surrounding layout can extend a range
*   - checkbox click: toggle + (first ✓) enter select mode
*   - long-press (touch): enter select mode + toggle (handled by parent)
*
* Semantics: the card is a focusable, labelled `group`, not a `button`. It
* contains real controls (the checkbox, the action buttons), and a button's
* children are presentational, so nested controls would vanish for assistive
* tech. The selection state is the checkbox's `aria-checked`.
*/
/** One media grid card (thumb, checkbox, actions and meta): a click opens it, or toggles it in select mode; replace it with `options.Card`. */
function MediaGridCard({ row, rowId, selected, selectMode, options, onToggle, onOpen }) {
	const [hovered, setHovered] = React.useState(false);
	const Thumb = options.Thumb ?? MediaGridThumb;
	const Checkbox = options.Checkbox ?? MediaGridCheckbox;
	const ActionOverlay = options.ActionOverlay ?? MediaGridActionOverlay;
	const Meta = options.Meta ?? MediaGridMeta;
	const kind = options.thumbKind?.(row) ?? "unknown";
	const src = options.thumbUrl?.(row);
	const aspect = options.aspect ?? "square";
	const title = options.title?.(row) ?? null;
	const subtitle = options.subtitle?.(row) ?? null;
	const actions = options.actions?.(row) ?? [];
	const name = typeof title === "string" && title !== "" ? title : rowId;
	const onClick = (e) => {
		if (isChildPress(e)) return;
		if (e.metaKey || e.ctrlKey) {
			e.preventDefault();
			onToggle(e);
			return;
		}
		if (e.shiftKey) {
			e.preventDefault();
			onToggle(e);
			return;
		}
		if (selectMode) onToggle(e);
		else onOpen();
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-media-grid-card": "",
		"data-row-id": rowId,
		"data-selected": selected || void 0,
		"data-select-mode": selectMode || void 0,
		onMouseEnter: () => setHovered(true),
		onMouseLeave: () => setHovered(false),
		onClick,
		onKeyDown: (e) => {
			if ((e.key === " " || e.key === "Enter") && !isChildPress(e)) {
				e.preventDefault();
				if (e.key === " ") onToggle(e);
				else onOpen();
			}
		},
		role: "group",
		"aria-label": name,
		tabIndex: 0,
		className: cn("group/mgcard relative cursor-pointer overflow-hidden rounded-lg border bg-card transition-shadow", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", selected ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-border-strong hover:shadow-sm"),
		children: [
			/* @__PURE__ */ jsx(Checkbox, {
				checked: selected,
				label: `Select ${name}`,
				visible: hovered || selectMode,
				onChange: (_next, e) => onToggle(e)
			}),
			/* @__PURE__ */ jsx(ActionOverlay, {
				row,
				actions,
				hidden: selectMode
			}),
			options.thumbOverlay ? /* @__PURE__ */ jsx("div", {
				className: "pointer-events-none absolute inset-0 z-[5]",
				children: options.thumbOverlay(row, selected)
			}) : null,
			/* @__PURE__ */ jsx(Thumb, {
				row,
				kind,
				src,
				aspect
			}),
			/* @__PURE__ */ jsx(Meta, {
				row,
				title,
				subtitle
			})
		]
	});
}
//#endregion
export { MediaGridCard };
