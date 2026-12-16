"use client";
import { PALETTE_CONTAINER, paletteDragId } from "../core/dnd.js";
import { useBuilder } from "../react/context.js";
import { useAddEntry, usePaletteSearch } from "../react/hooks.js";
import { TypeIcon } from "./icons.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useDraggable } from "@kitora/dnd";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { Search } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
import { useRoving } from "@kitora/keyboard/roving";
//#region src/ui/palette.tsx
/** The palette, grouped, with a filter box. */
function BuilderPalette({ className, classNames, hideSearch, renderEntry }) {
	const { palette } = useBuilder();
	const { query, setQuery, groups, empty } = usePaletteSearch();
	const { ref } = useRoving({
		orientation: "vertical",
		typeahead: true
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-full w-full min-h-0 flex-col", classNames?.root, className),
		"data-fb": "palette",
		children: [hideSearch ? null : /* @__PURE__ */ jsxs("div", {
			className: cn("flex h-9 shrink-0 items-center gap-1.5 border-b px-2", classNames?.search),
			children: [/* @__PURE__ */ jsx(Search, {
				"aria-hidden": true,
				className: "size-3.5 text-muted-foreground"
			}), /* @__PURE__ */ jsx("input", {
				type: "search",
				value: query,
				onChange: (e) => setQuery(e.target.value),
				placeholder: "Find a field",
				"aria-label": "Find a field",
				className: cn("h-7 w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground", classNames?.searchInput)
			})]
		}), /* @__PURE__ */ jsxs("div", {
			ref,
			className: cn("min-h-0 flex-1 overflow-y-auto p-2", classNames?.list),
			children: [groups.map(({ group, entries }) => /* @__PURE__ */ jsxs("section", {
				className: cn("mb-2.5", classNames?.group),
				"aria-label": group,
				"data-fb-group": group,
				children: [/* @__PURE__ */ jsx("h3", {
					className: cn("mb-1 px-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase", classNames?.groupTitle),
					children: group
				}), /* @__PURE__ */ jsx("ul", {
					className: "grid grid-cols-1 gap-1",
					children: entries.map((entry) => /* @__PURE__ */ jsx(PaletteItem, {
						entry,
						index: palette.indexOf(entry),
						classNames,
						renderEntry
					}, entry.type))
				})]
			}, group)), empty ? /* @__PURE__ */ jsxs("p", {
				className: cn("px-1 py-4 text-center text-[12px] text-muted-foreground", classNames?.empty),
				children: [
					"No field matches “",
					query,
					"”."
				]
			}) : null]
		})]
	});
}
function PaletteItem({ entry, index, classNames, renderEntry }) {
	const add = useAddEntry();
	const { ref, isDragging, handleProps } = useDraggable({
		id: paletteDragId(entry.type),
		container: PALETTE_CONTAINER,
		index,
		data: entry.type,
		operations: ["copy"]
	});
	return /* @__PURE__ */ jsx("li", {
		ref,
		"data-palette-type": entry.type,
		"data-dnd-a11y": "none",
		"data-dragging": isDragging || void 0,
		children: /* @__PURE__ */ jsx(IconName, {
			label: entry.hint ? `${entry.hint} — drag onto the form, or click to add` : "Drag onto the form, or click to add",
			hint: true,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				...handleProps,
				"data-roving-item": "",
				"data-roving-label": entry.label,
				onClick: () => add(entry.type),
				className: cn("flex h-7 w-full cursor-grab items-center gap-2 rounded-md border border-transparent px-2 text-left text-[13px] select-none hover:border-border hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing", isDragging && "opacity-50", classNames?.entry),
				children: renderEntry ? renderEntry({
					entry,
					isDragging
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
					className: cn("flex size-5 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground", classNames?.entryIcon),
					children: /* @__PURE__ */ jsx(TypeIcon, { type: entry.type })
				}), /* @__PURE__ */ jsx(TruncatedText, { children: entry.label })] })
			})
		})
	});
}
//#endregion
export { BuilderPalette };
