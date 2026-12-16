"use client";
import { DEFAULT_EMOJIS, DEFAULT_EMOJI_ITEMS, EMOJI_SKIN_TONES, emojiDataOf, emojiLookup, glyphOf, hasEmojiSkins, isRichEmojiData, pushRecentEmoji, searchEmojiData, withRecentEmoji } from "../core/emoji.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { usePickersMessages } from "./messages.js";
import { createContext, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { HiddenInputs, RequiredProxy, Toolbar, useFieldControl, useToolbarRootContext } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Clock, SmilePlus } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ROVING_ITEM_ATTR, useRoving } from "@kitora/keyboard/roving";
import { EnsureOverlayUi, Popover } from "@kitora/overlay";
import { Input } from "@kitora/ui/input";
//#region src/ui/emoji-picker.tsx
/** Columns of the emoji grid (and the roving grid's row length). */
const EMOJI_COLUMNS = 8;
/** One emoji cell: 32 px, a touch target (it was 28 px). */
const CELL = "grid size-8 place-items-center rounded text-lg leading-none hover:bg-muted focus-visible:bg-muted focus-visible:outline-none aria-pressed:bg-accent aria-pressed:ring-1 aria-pressed:ring-ring/40";
/** The attribute on each emoji button holding its index in the padded grid. */
const CELL_ATTR = "data-emoji-cell";
function cellsOf(data, columns) {
	const cells = [];
	const starts = [];
	for (const category of data) {
		starts.push(cells.length);
		cells.push(...category.emojis);
		const gap = (columns - category.emojis.length % columns) % columns;
		for (let i = 0; i < gap; i++) cells.push(null);
	}
	return {
		cells,
		starts
	};
}
const EmojiPickerContext = /* @__PURE__ */ createContext(null);
/** The nearest `EmojiPicker.Root`'s state; throws outside one so a misplaced part fails loudly. */
function useEmojiPickerContext() {
	const ctx = useContext(EmojiPickerContext);
	if (!ctx) throw new Error("EmojiPicker parts must sit inside <EmojiPicker.Root>");
	return ctx;
}
const nameOf = (item) => item.name;
/** The picker's state (data, search, the hovered emoji) for the parts inside it; renders no element of its own. */
function EmojiPickerRoot({ onPick, emojis = DEFAULT_EMOJI_ITEMS, columns = EMOJI_COLUMNS, itemLabel = nameOf, recent, onRecentChange, recentLimit = 16, skinTone, defaultSkinTone = 0, onSkinToneChange, value: chosenValue, children }) {
	const msg = usePickersMessages();
	const base = useId();
	const source = useMemo(() => emojiDataOf(emojis), [emojis]);
	const data = useMemo(() => withRecentEmoji(source, recent ?? [], msg.recentlyUsed), [
		source,
		recent,
		msg.recentlyUsed
	]);
	const lookup = useMemo(() => emojiLookup(source), [source]);
	const [skinState, setSkinState] = useState(defaultSkinTone);
	const skin = skinTone ?? skinState;
	const setSkin = (next) => {
		if (next === skin) return;
		if (skinTone === void 0) setSkinState(next);
		onSkinToneChange?.(next);
	};
	const [query, setQuery] = useState("");
	const visible = useMemo(() => searchEmojiData(data, query), [data, query]);
	const grid = useMemo(() => cellsOf(visible, columns), [visible, columns]);
	const [active, setActive] = useState(null);
	const [pendingCategory, setPendingCategory] = useState(null);
	const focusRef = useRef(null);
	const value = {
		data,
		visible,
		query,
		setQuery,
		grid,
		columns,
		itemLabel,
		pick: (item) => {
			const glyph = glyphOf(item, skin);
			onPick?.(glyph, {
				item,
				skin: glyph === item.emoji ? 0 : skin
			});
			if (recent !== void 0) onRecentChange?.(pushRecentEmoji(recent, glyph, lookup, recentLimit));
		},
		skin,
		setSkin,
		hasSkins: hasEmojiSkins(source),
		isChosen: chosenValue === void 0 ? void 0 : (item) => chosenValue !== null && (chosenValue === item.emoji || lookup.get(chosenValue) === item),
		active,
		setActive,
		focusCell: (index) => focusRef.current?.(index),
		registerFocusCell: (focus) => {
			focusRef.current = focus;
		},
		pendingCategory,
		setPendingCategory,
		ids: {
			grid: `${base}-grid`,
			section: (i) => `${base}-section-${i}`,
			heading: (i) => `${base}-heading-${i}`
		},
		msg
	};
	return /* @__PURE__ */ jsx(EmojiPickerContext.Provider, {
		value,
		children
	});
}
/**
* Scrolls the grid's own scroller so `section` starts at its top (`start`), or only as far as needed to show its start
* (`nearest`). Never `scrollIntoView`: that scrolls every scrolling ancestor, the page too, and an anchored popover
* closes when the page under it scrolls. A grid that does not scroll (the quick set) is left alone.
*/
function revealSection(section, block) {
	const scroller = section?.closest("[data-slot=\"emoji-grid\"]");
	if (!section || !scroller || scroller.scrollHeight <= scroller.clientHeight) return;
	const offset = section.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
	if (block === "start" || offset < 0 || offset > scroller.clientHeight) scroller.scrollTop += offset;
}
/** The index of the first emoji (not a gap) at or after `from`, or -1. */
function firstCell(cells, from = 0) {
	for (let i = from; i < cells.length; i++) if (cells[i] !== null) return i;
	return -1;
}
/** The search box: filters by name and keywords; ArrowDown moves into the grid, Enter picks the first result. Reads the `input` slot (ui's `Input`). */
function EmojiPickerSearch({ className, placeholder }) {
	const { query, setQuery, grid, pick, focusCell, ids, msg } = useEmojiPickerContext();
	const onKeyDown = (event) => {
		const first = firstCell(grid.cells);
		if (event.key === "ArrowDown" && first >= 0) {
			event.preventDefault();
			focusCell(first);
		} else if (event.key === "Enter") {
			event.preventDefault();
			const item = grid.cells[first];
			if (item) pick(item);
		}
	};
	return /* @__PURE__ */ jsx(Input, {
		type: "search",
		value: query,
		onChange: (event) => setQuery(event.currentTarget.value),
		onKeyDown,
		placeholder: placeholder ?? msg.searchEmoji,
		"aria-label": placeholder ?? msg.searchEmoji,
		"aria-controls": ids.grid,
		autoComplete: "off",
		spellCheck: false,
		"data-slot": "emoji-search",
		className: cn("h-8", className)
	});
}
/** The category bar: one button per named category (its first emoji as the icon), a roving toolbar; activating one scrolls its section into view and focuses its first emoji. */
function EmojiPickerCategories({ className }) {
	const { data, query, setQuery, grid, active, focusCell, setPendingCategory, ids, msg } = useEmojiPickerContext();
	const { ref } = useRoving({
		layout: "list",
		orientation: "horizontal",
		loop: true,
		typeahead: false
	});
	const named = data.map((category, index) => ({
		category,
		index
	})).filter(({ category }) => category.label !== "" && category.emojis.length > 0);
	const current = active ? data.findIndex((category) => category.emojis.includes(active)) : -1;
	const go = (index) => {
		if (query !== "") {
			setQuery("");
			setPendingCategory(index);
			return;
		}
		revealSection(document.getElementById(ids.section(index)), "start");
		const start = grid.starts[index];
		if (start !== void 0) focusCell(start);
	};
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "toolbar",
		"aria-label": msg.emojiCategories,
		"aria-controls": ids.grid,
		"data-slot": "emoji-categories",
		className: cn("flex gap-0.5", className),
		children: named.map(({ category, index }) => /* @__PURE__ */ jsx(IconName, {
			label: category.label,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				[ROVING_ITEM_ATTR]: "",
				"aria-label": category.label,
				"aria-current": index === current ? "true" : void 0,
				onClick: () => go(index),
				className: "grid size-8 place-items-center rounded text-base leading-none text-muted-foreground opacity-70 hover:bg-muted hover:opacity-100 focus-visible:bg-muted focus-visible:opacity-100 focus-visible:outline-none aria-[current=true]:bg-muted aria-[current=true]:opacity-100",
				children: category.id === "recent" ? /* @__PURE__ */ jsx(Clock, {
					"aria-hidden": "true",
					className: "size-4"
				}) : /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					children: category.emojis[0]?.emoji
				})
			})
		}, category.id))
	});
}
/** The emoji grid: one section per category (a `role="group"` named by its heading), one tab stop with roving arrows. */
function EmojiPickerGrid({ className }) {
	const { visible, grid, columns, itemLabel, pick, skin, isChosen, setActive, registerFocusCell, pendingCategory, setPendingCategory, query, ids, msg } = useEmojiPickerContext();
	const container = useRef(null);
	const elementAt = (index) => container.current?.querySelector(`[${CELL_ATTR}="${index}"]`) ?? null;
	const source = {
		count: () => grid.cells.length,
		elementAt: (index) => elementAt(index),
		mounted: () => [...container.current?.querySelectorAll(`[${CELL_ATTR}]`) ?? []].map((el) => [Number(el.getAttribute(CELL_ATTR)), el]),
		indexOf: (element) => {
			const cell = element.closest(`[${CELL_ATTR}]`);
			return cell && container.current?.contains(cell) ? Number(cell.getAttribute(CELL_ATTR)) : -1;
		},
		isDisabled: (index) => grid.cells[index] === null
	};
	const { ref, roving } = useRoving({
		layout: "grid",
		columns,
		loop: true,
		typeahead: false,
		source
	});
	const setRef = (element) => {
		container.current = element;
		ref(element);
	};
	const focusCell = (index) => roving?.setActive(index, { focus: true });
	useLayoutEffect(() => {
		registerFocusCell(roving ? (index) => roving.setActive(index, { focus: true }) : null);
		return () => registerFocusCell(null);
	});
	useLayoutEffect(() => {
		const first = firstCell(grid.cells);
		if (roving && first >= 0 && (grid.cells[roving.active()] ?? null) === null) roving.setActive(first);
	}, [roving, grid]);
	useLayoutEffect(() => {
		if (pendingCategory === null || query !== "" || !roving) return;
		const start = grid.starts[pendingCategory];
		revealSection(document.getElementById(ids.section(pendingCategory)), "start");
		if (start !== void 0) roving.setActive(start, { focus: true });
		setPendingCategory(null);
	}, [
		pendingCategory,
		query,
		roving,
		grid,
		ids,
		setPendingCategory
	]);
	const onKeyDownCapture = (event) => {
		if (event.key !== "PageDown" && event.key !== "PageUp") return;
		const at = source.indexOf(event.target);
		if (at < 0) return;
		event.preventDefault();
		event.stopPropagation();
		let section = 0;
		grid.starts.forEach((start, k) => {
			if (start <= at) section = k;
		});
		const target = grid.starts[event.key === "PageDown" ? Math.min(grid.starts.length - 1, section + 1) : Math.max(0, section - 1)];
		if (target !== void 0) {
			revealSection(document.getElementById(ids.section(grid.starts.indexOf(target))), "nearest");
			focusCell(target);
		}
	};
	return /* @__PURE__ */ jsx("div", {
		ref: setRef,
		id: ids.grid,
		"data-slot": "emoji-grid",
		onKeyDownCapture,
		onPointerLeave: () => setActive(null),
		className: cn("flex flex-col", className),
		children: visible.map((category, k) => {
			const start = grid.starts[k] ?? 0;
			const heading = category.label !== "";
			return /* @__PURE__ */ jsxs("section", {
				id: ids.section(k),
				"data-slot": "emoji-section",
				className: "flex flex-col",
				children: [heading ? /* @__PURE__ */ jsx("div", {
					id: ids.heading(k),
					className: "sticky top-0 z-10 bg-popover px-1 pt-1.5 pb-1 text-xs font-medium text-muted-foreground",
					children: category.label
				}) : null, /* @__PURE__ */ jsx("div", {
					role: "group",
					...heading ? { "aria-labelledby": ids.heading(k) } : { "aria-label": msg.emoji },
					className: "grid gap-0.5",
					style: { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` },
					children: category.emojis.map((item, i) => /* @__PURE__ */ jsx("button", {
						type: "button",
						[CELL_ATTR]: start + i,
						"aria-label": itemLabel(item),
						"aria-pressed": isChosen ? isChosen(item) : void 0,
						onClick: () => pick(item),
						onFocus: () => setActive(item),
						onPointerEnter: () => setActive(item),
						className: CELL,
						children: glyphOf(item, skin)
					}, `${item.emoji}-${i}`))
				})]
			}, category.id);
		})
	});
}
/** Shown, and announced through a polite live region, when a search finds nothing. */
function EmojiPickerEmpty({ className, children }) {
	const { visible, query, msg } = useEmojiPickerContext();
	const empty = query.trim() !== "" && visible.length === 0;
	return /* @__PURE__ */ jsx("p", {
		role: "status",
		"data-slot": "emoji-empty",
		className: cn(empty ? "px-2 py-6 text-center text-[13px] text-muted-foreground" : "sr-only", className),
		children: empty ? children ?? msg.noEmojiFound : null
	});
}
/** The hovered or focused emoji, large, with its name (a visual aid: each button already carries its name). */
function EmojiPickerPreview({ className }) {
	const { active, skin, msg } = useEmojiPickerContext();
	return /* @__PURE__ */ jsxs("div", {
		"aria-hidden": "true",
		"data-slot": "emoji-preview",
		className: cn("flex h-10 min-w-0 items-center gap-2 px-1.5", className),
		children: [/* @__PURE__ */ jsx("span", {
			className: "text-2xl leading-none",
			children: active ? glyphOf(active, skin) : ""
		}), /* @__PURE__ */ jsx(TruncatedText, {
			focusable: false,
			className: "text-[13px] text-muted-foreground",
			children: active ? active.name : msg.pickAnEmoji
		})]
	});
}
/** The hand each skin-tone radio shows, default to dark. */
const SKIN_SWATCHES = [
	"✋",
	"✋🏻",
	"✋🏼",
	"✋🏽",
	"✋🏾",
	"✋🏿"
];
/**
* The skin-tone selector: a radio group of six (default, then light to dark), one tab stop; arrows move and select, as a
* radio group does. The tone applies to every emoji with `skins`, in the grid, the preview and what `onPick` receives.
*/
function EmojiPickerSkinTones({ className }) {
	const { skin, setSkin, msg } = useEmojiPickerContext();
	const names = [
		msg.skinToneDefault,
		msg.skinToneLight,
		msg.skinToneMediumLight,
		msg.skinToneMedium,
		msg.skinToneMediumDark,
		msg.skinToneDark
	];
	const group = useRef(null);
	const { ref, roving } = useRoving({
		layout: "list",
		orientation: "horizontal",
		loop: true,
		typeahead: false,
		initial: skin,
		onActiveChange: (index) => {
			if (group.current?.contains(document.activeElement)) setSkin(index);
		}
	});
	useLayoutEffect(() => {
		if (roving && roving.active() !== skin) roving.setActive(skin);
	}, [roving, skin]);
	const setRef = (element) => {
		group.current = element;
		ref(element);
	};
	return /* @__PURE__ */ jsx("div", {
		ref: setRef,
		role: "radiogroup",
		"aria-label": msg.skinTone,
		"data-slot": "emoji-skin-tones",
		className: cn("flex shrink-0 gap-0.5", className),
		children: EMOJI_SKIN_TONES.map((tone) => /* @__PURE__ */ jsx(IconName, {
			label: names[tone],
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				role: "radio",
				"aria-checked": tone === skin,
				"aria-label": names[tone],
				[ROVING_ITEM_ATTR]: "",
				onClick: () => setSkin(tone),
				className: "grid size-8 place-items-center rounded text-base leading-none opacity-60 hover:bg-muted hover:opacity-100 focus-visible:bg-muted focus-visible:opacity-100 focus-visible:outline-none aria-checked:bg-muted aria-checked:opacity-100",
				children: /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					children: SKIN_SWATCHES[tone]
				})
			})
		}, tone))
	});
}
/** The panel inside a Root: the search box, the category bar, the grid, the empty state, the preview and the skin tones, as the data calls for. */
function EmojiPickerLayout({ emojis, search, preview }) {
	const data = useMemo(() => emojiDataOf(emojis), [emojis]);
	const rich = isRichEmojiData(data);
	const showSearch = search ?? rich;
	const showPreview = preview ?? rich;
	const showCategories = data.filter((category) => category.label !== "").length > 1;
	const showSkins = hasEmojiSkins(data);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			showSearch ? /* @__PURE__ */ jsx(EmojiPickerSearch, {}) : null,
			showCategories ? /* @__PURE__ */ jsx(EmojiPickerCategories, {}) : null,
			/* @__PURE__ */ jsx(EmojiPickerGrid, { className: rich ? "max-h-64 overflow-y-auto overscroll-contain" : void 0 }),
			showSearch ? /* @__PURE__ */ jsx(EmojiPickerEmpty, {}) : null,
			showPreview || showSkins ? /* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center gap-1", showPreview && "border-t pt-1.5"),
				children: [showPreview ? /* @__PURE__ */ jsx(EmojiPickerPreview, { className: "flex-1" }) : null, showSkins ? /* @__PURE__ */ jsx(EmojiPickerSkinTones, { className: showPreview ? void 0 : "ms-auto" }) : null]
			}) : null
		]
	});
}
/** The picker inline, without a popover (for embedding in a page, a sheet or your own overlay): search, categories, grid and preview as the data calls for. */
function EmojiPickerPanel({ search, preview, label, className, emojis = DEFAULT_EMOJI_ITEMS, ...root }) {
	return /* @__PURE__ */ jsx(EmojiPickerRoot, {
		emojis,
		...root,
		children: /* @__PURE__ */ jsx("div", {
			...label ? {
				role: "group",
				"aria-label": label
			} : {},
			"data-slot": "emoji-panel",
			className: cn("inline-flex w-max max-w-full flex-col rounded-lg border bg-popover p-1.5 text-popover-foreground", className),
			children: /* @__PURE__ */ jsx(EmojiPickerLayout, {
				emojis,
				search,
				preview
			})
		})
	});
}
/**
* A popover of emoji behind a smiley button: the default quick set as one grid, or your `EmojiData` with search, a
* category bar and a preview. Anchoring, Escape, outside press and focus return come from the overlay kit's `Popover`;
* the arrows from the keyboard kit's roving focus. Picking calls `onPick` and closes. In value mode the trigger is a form
* control that shows the chosen emoji, posts it under `name` and reports to a surrounding `Field`.
*/
function EmojiPickerPreset({ onPick, emojis = DEFAULT_EMOJI_ITEMS, trigger, label, search, preview, value, defaultValue, onChange, name, form, required, disabled, invalid, id, open: openProp, defaultOpen = false, onOpenChange, side = "top", align = "end", closeOnPick = true, ...root }) {
	const msg = usePickersMessages();
	const [openState, setOpenState] = useState(defaultOpen);
	const open = openProp ?? openState;
	const setOpen = (next) => {
		if (openProp === void 0) setOpenState(next);
		onOpenChange?.(next);
	};
	const valueMode = value !== void 0 || defaultValue !== void 0 || onChange !== void 0 || name !== void 0 || required === true;
	const [chosen, setChosen] = useControllableState({
		value,
		defaultValue: defaultValue ?? null,
		onChange: (next) => next !== null && onChange?.(next)
	});
	const data = useMemo(() => emojiDataOf(emojis), [emojis]);
	const toolbar = useToolbarRootContext(true);
	const chosenName = chosen === null ? null : emojiLookup(data).get(chosen)?.name ?? chosen;
	const triggerRef = useRef(null);
	const binding = useFieldControl({
		id,
		value: chosen ?? "",
		name,
		disabled,
		invalid,
		ignoreField: !valueMode,
		focusTarget: () => triggerRef.current
	});
	const valueId = useId();
	const title = label ?? msg.addReaction;
	const named = binding.labelId !== void 0 && label === void 0;
	const triggerElement = valueMode ? /* @__PURE__ */ jsxs(Button, {
		ref: triggerRef,
		type: "button",
		variant: "outline",
		size: "icon-sm",
		id: binding.id,
		"aria-label": named ? void 0 : chosenName ? `${title}: ${chosenName}` : title,
		"aria-labelledby": named ? `${binding.labelId} ${valueId}` : void 0,
		"aria-describedby": binding.describedBy,
		"aria-invalid": binding.invalid || void 0,
		disabled: binding.disabled,
		"data-slot": "emoji-picker-trigger",
		className: "text-lg leading-none",
		children: [chosen !== null ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			children: chosen
		}) : trigger ?? /* @__PURE__ */ jsx(SmilePlus, {
			"aria-hidden": "true",
			className: "size-4 text-muted-foreground"
		}), /* @__PURE__ */ jsx("span", {
			id: valueId,
			hidden: true,
			children: chosenName ?? msg.pickAnEmoji
		})]
	}) : /* @__PURE__ */ jsx(IconName, {
		label: title,
		children: /* @__PURE__ */ jsx("button", {
			ref: triggerRef,
			type: "button",
			"aria-label": title,
			id,
			disabled,
			className: "inline-grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
			children: trigger ?? /* @__PURE__ */ jsx(SmilePlus, { className: "size-3.5" })
		})
	});
	return /* @__PURE__ */ jsxs(EnsureOverlayUi, { children: [/* @__PURE__ */ jsx(EmojiPickerRoot, {
		...root,
		emojis: data,
		value: valueMode ? chosen : void 0,
		onPick: (emoji, details) => {
			if (valueMode) setChosen(emoji);
			onPick?.(emoji, details);
			if (closeOnPick) setOpen(false);
		},
		children: /* @__PURE__ */ jsx(Popover, {
			name: title,
			open,
			onOpenChange: setOpen,
			side,
			align,
			className: "w-auto max-w-none p-1.5",
			trigger: toolbar ? /* @__PURE__ */ jsx(Toolbar.Button, { render: triggerElement }) : triggerElement,
			children: /* @__PURE__ */ jsx(EmojiPickerLayout, {
				emojis: data,
				search,
				preview
			})
		})
	}), valueMode ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(HiddenInputs, {
		name: binding.name,
		value: chosen ?? "",
		form,
		disabled: binding.disabled
	}), /* @__PURE__ */ jsx(RequiredProxy, {
		required,
		filled: chosen !== null,
		form,
		disabled: binding.disabled,
		focusTarget: () => triggerRef.current
	})] }) : null] });
}
/** The emoji picker preset plus its parts for composing your own (see the file header). */
const EmojiPicker = /* @__PURE__ */ Object.assign(EmojiPickerPreset, {
	Root: EmojiPickerRoot,
	Panel: EmojiPickerPanel,
	Search: EmojiPickerSearch,
	Categories: EmojiPickerCategories,
	Grid: EmojiPickerGrid,
	Empty: EmojiPickerEmpty,
	Preview: EmojiPickerPreview,
	SkinTones: EmojiPickerSkinTones
});
//#endregion
export { DEFAULT_EMOJIS, DEFAULT_EMOJI_ITEMS, EmojiPicker, useEmojiPickerContext };
