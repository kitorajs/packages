"use client";
import { groupRows } from "../core/model.js";
import { cn, groupLabelClass, markClass, mutedClass, rowClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { Fragment } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Check, ChevronDown, ChevronRight, LoaderCircle, Plus, Search, X } from "lucide-react";
import { Highlight } from "@kitora/ui/highlight";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/parts.tsx
/** The default glyph size: 14px. Dropped when the host passes `size`, because a CSS size class beats the svg's width/height attributes and would swallow it. */
const GLYPH_SIZE_CLASS = "size-3.5";
/** Every glyph never shrinks in a flex row. */
const GLYPH_CLASS = "shrink-0";
/**
* Wraps a lucide icon in the kit's glyph defaults: 14px, `shrink-0`, `aria-hidden`. Every lucide prop
* passes through, so `className="size-3"` or `size={16}` resizes it and `aria-hidden={false}` (with a
* label) exposes it. Invariant: the props stay `LucideProps`, because search re-exports these glyphs
* under the names that took `LucideProps` before 0affd49, and narrowing them breaks consumers.
*/
function glyph(Icon, extra) {
	return function Glyph({ className, size, ...props }) {
		return /* @__PURE__ */ jsx(Icon, {
			"aria-hidden": "true",
			size,
			...props,
			className: cn(size === void 0 ? GLYPH_SIZE_CLASS : void 0, GLYPH_CLASS, extra, className)
		});
	};
}
/** A check mark glyph (14px, `aria-hidden`), the mark of a selected option. */
const CheckIcon = glyph(Check);
/** A down chevron glyph (14px, `aria-hidden`), on a picker's closed control. */
const ChevronDownIcon = glyph(ChevronDown);
/** A right chevron glyph (14px, `aria-hidden`), on a branch row or a submenu trigger. */
const ChevronRightIcon = glyph(ChevronRight);
/** An × glyph (14px, `aria-hidden`), on clear and remove buttons. */
const XIcon = glyph(X);
/** A plus glyph (14px, `aria-hidden`), on "Create …" and action rows. */
const PlusIcon = glyph(Plus);
/** A magnifier glyph (14px, `aria-hidden`), in search fields. */
const SearchIcon = glyph(Search);
/** A spinning loader glyph (14px, `aria-hidden`), on loading rows. */
const SpinnerIcon = glyph(LoaderCircle, "animate-spin");
/** A checkbox square for multi-select rows and tree checkboxes. */
function CheckBox({ state }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("grid size-3.5 shrink-0 place-items-center rounded-[3px] border", state === "unchecked" ? "border-muted-foreground/50 bg-background" : "border-[color:var(--row-mark,var(--primary))] bg-primary text-primary-foreground"),
		children: state === "checked" ? /* @__PURE__ */ jsx(CheckIcon, { className: "size-3" }) : state === "mixed" ? /* @__PURE__ */ jsx("span", { className: "h-0.5 w-2 rounded bg-current" }) : null
	});
}
/** The default inside of an option row: icon, label (highlighted), description, hint. */
function ItemContent({ item, query }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		item.icon ? /* @__PURE__ */ jsx("span", {
			className: cn("grid size-4 shrink-0 place-items-center [&_svg]:size-3.5", mutedClass),
			children: item.icon
		}) : null,
		/* @__PURE__ */ jsxs(TruncatedText, {
			measure: "rest",
			className: "flex-1",
			children: [/* @__PURE__ */ jsx(Highlight, {
				text: item.label,
				query
			}), item.description ? /* @__PURE__ */ jsx("span", {
				className: cn("ms-2 text-[12px]", mutedClass),
				children: item.description
			}) : null]
		}),
		item.hint ? /* @__PURE__ */ jsx("span", {
			className: cn("ms-auto shrink-0 ps-3 text-[11px] tabular-nums", mutedClass),
			children: item.hint
		}) : null
	] });
}
/** How a list marks selection: a trailing check (single) or a leading checkbox (multiple). */
const SELECTION_MARKS = [
	"check",
	"checkbox",
	"none"
];
/**
* The `data-index` of the option a click landed in, or null (a click on a heading, a separator or
* the gap between rows). Lists put one click handler on a container instead of one per option: the
* options never hold focus themselves (the field keeps it through `aria-activedescendant`, or the
* list's roving tabindex moves it), so the keyboard path is the key handler that owns focus, and the
* pointer path is this delegated click.
*/
function optionIndexOf(target) {
	if (!(target instanceof Element)) return null;
	const option = target.closest("[role=option][data-index]");
	if (!option) return null;
	const index = Number(option.dataset.index);
	return Number.isInteger(index) ? index : null;
}
function Option({ row, selected, idPrefix, query, mark, renderItem, onHover }) {
	const on = selected.has(row.item.id);
	const disabled = row.item.disabled === true;
	return /* @__PURE__ */ jsxs("div", {
		role: "option",
		tabIndex: -1,
		id: `${idPrefix}-${row.index}`,
		"data-roving-item": "",
		"data-index": row.index,
		"data-roving-label": row.item.label,
		"aria-selected": on,
		"aria-disabled": disabled || void 0,
		className: cn(rowClass, mark === "check" && "pe-7"),
		onPointerMove: onHover ? () => onHover(row) : void 0,
		children: [
			mark === "checkbox" ? /* @__PURE__ */ jsx(CheckBox, { state: on ? "checked" : "unchecked" }) : null,
			renderItem ? renderItem(row.item, {
				selected: on,
				disabled,
				query: query ?? ""
			}) : /* @__PURE__ */ jsx(ItemContent, {
				item: row.item,
				query: query ?? ""
			}),
			mark === "check" && on ? /* @__PURE__ */ jsx(CheckIcon, { className: cn("absolute end-2", markClass) }) : null
		]
	});
}
/**
* The rows of a listbox: section groups with headings, then options. A click on an option is
* handled once, on a layout-neutral (`display: contents`) presentational wrapper, so the
* listbox's own layout and accessibility tree see the rows as direct children.
*/
function OptionList({ rows, grouped = true, ...rest }) {
	const msg = useCollectionsMessages();
	const { onPick, ...optionProps } = rest;
	const onClick = (event) => {
		const index = optionIndexOf(event.target);
		const row = index === null ? void 0 : rows.find((r) => r.kind === "item" && r.index === index);
		if (row) onPick(row, event);
	};
	const blocks = groupRows(rows, grouped).map((block) => {
		const options = block.rows.map((row) => /* @__PURE__ */ jsx(Option, {
			row,
			...optionProps
		}, row.key));
		if (block.section === null) return /* @__PURE__ */ jsx(Fragment, { children: options }, block.key);
		const label = block.section.label;
		const headingId = `${rest.idPrefix}-${block.key}`;
		return /* @__PURE__ */ jsxs("div", {
			role: "group",
			"aria-labelledby": label ? headingId : void 0,
			"aria-label": label ? void 0 : msg.group,
			children: [
				block.first ? null : /* @__PURE__ */ jsx("div", {
					"aria-hidden": "true",
					"data-separator": "",
					className: "-mx-1 my-1 h-px bg-border"
				}),
				label ? /* @__PURE__ */ jsx("div", {
					id: headingId,
					role: "presentation",
					className: groupLabelClass,
					children: label
				}) : null,
				options
			]
		}, block.key);
	});
	return /* @__PURE__ */ jsx("div", {
		role: "presentation",
		className: "contents",
		onClick,
		children: blocks
	});
}
/** A status row inside a popup (loading, empty, error); not an option, so roving skips it. */
function StatusRow({ children, tone = "muted" }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-7 items-center gap-2 px-2 text-[12px]", tone === "error" ? "text-destructive" : mutedClass),
		children
	});
}
//#endregion
export { CheckBox, CheckIcon, ChevronDownIcon, ChevronRightIcon, ItemContent, OptionList, PlusIcon, SELECTION_MARKS, SearchIcon, SpinnerIcon, StatusRow, XIcon, optionIndexOf };
