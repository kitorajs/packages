import { createTypeahead, gridIndex, gridMove, listIndex, listMove } from "./roving/nav.js";
//#region src/core/listbox.ts
/** `Object.is`: object values that are not the same reference need `isItemEqualToValue`. */
const defaultItemEquality = (itemValue, selectedValue) => Object.is(itemValue, selectedValue);
/** Compares with `comparer`, except that a missing (`null` or `undefined`) value only equals itself. */
function compareItemEquality(itemValue, selectedValue, comparer) {
	if (itemValue == null || selectedValue == null) return Object.is(itemValue, selectedValue);
	return comparer(itemValue, selectedValue);
}
/** Whether any of `selectedValues` is `itemValue`. */
function selectedValueIncludes(selectedValues, itemValue, comparer) {
	if (!selectedValues || selectedValues.length === 0) return false;
	return selectedValues.some((selectedValue) => selectedValue !== void 0 && compareItemEquality(itemValue, selectedValue, comparer));
}
/** The index of the first item value that is `selectedValue`, or -1. Holes (an unregistered index) are skipped. */
function findItemIndex(itemValues, selectedValue, comparer) {
	if (!itemValues || itemValues.length === 0) return -1;
	return itemValues.findIndex((itemValue) => itemValue !== void 0 && compareItemEquality(itemValue, selectedValue, comparer));
}
/** `selectedValues` without `itemValue`. */
function removeItem(selectedValues, itemValue, comparer) {
	return selectedValues.filter((selectedValue) => !compareItemEquality(itemValue, selectedValue, comparer));
}
/** A value as the text a form submits: a string as it is, nothing as `""`, anything else as JSON. */
function serializeValue(value) {
	if (value == null) return "";
	if (typeof value === "string") return value;
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
/** The text an item value shows: `itemToStringLabel`, else an object's `label` (then its `value`), else the serialised value. */
function stringifyAsLabel(item, itemToStringLabel) {
	if (itemToStringLabel && item != null) return itemToStringLabel(item) ?? "";
	if (item && typeof item === "object") {
		if ("label" in item && item.label != null) return String(item.label);
		if ("value" in item) return String(item.value);
	}
	return serializeValue(item);
}
/** The text a form submits for an item value: `itemToStringValue`, else the `value` of a `{ value, label }` object, else the serialised value. */
function stringifyAsValue(item, itemToStringValue) {
	if (itemToStringValue && item != null) return itemToStringValue(item) ?? "";
	if (item && typeof item === "object" && "value" in item && "label" in item) return serializeValue(item.value);
	return serializeValue(item);
}
/** True for an array of groups (its first entry has `items`). */
function isGroupedItems(items) {
	const first = items?.[0];
	return items != null && items.length > 0 && typeof first === "object" && first != null && "items" in first;
}
/** The entries of an array `items`, groups flattened in order. */
function flattenListboxItems(items) {
	return isGroupedItems(items) ? items.flatMap((group) => group.items) : items;
}
/** True when `items` has an entry whose value is `null` or `undefined` and that has a label (the "no choice" option the placeholder is replaced by). */
function hasNullItemLabel(items) {
	if (items == null) return false;
	if (!Array.isArray(items)) return "null" in items;
	return flattenListboxItems(items).some((item) => item != null && item.value == null && item.label != null);
}
/** True when a value counts as chosen: not `null` / `undefined`, not an empty selection, not an empty serialisation. */
function hasSelectedValue(value, multiple, itemToStringValue) {
	if (value == null) return false;
	if (multiple && Array.isArray(value)) return value.length > 0;
	return stringifyAsValue(value, itemToStringValue) !== "";
}
/**
* What the trigger shows for `value`: `itemToStringLabel` first, an object's own `label`, then the label `items` gives it (a record by key, an
* array by value), else the value as text. The label of an `items` entry may be any node, so the result is `unknown` here.
*/
function resolveSelectedLabel(value, items, itemToStringLabel) {
	const fallback = () => stringifyAsLabel(value, itemToStringLabel);
	if (itemToStringLabel && value != null) return itemToStringLabel(value);
	if (value && typeof value === "object" && "label" in value && value.label != null) return value.label;
	if (items && !Array.isArray(items)) return items[value] ?? fallback();
	if (Array.isArray(items)) {
		const flat = flattenListboxItems(items);
		if (value == null || typeof value !== "object") {
			const match = flat.find((item) => item.value === value);
			return match && match.label != null ? match.label : fallback();
		}
		if ("value" in value) {
			const match = flat.find((item) => item && item.value === value.value);
			if (match && match.label != null) return match.label;
		}
	}
	return fallback();
}
/** The labels of several values (a multiple select shows them joined), in order. */
function resolveMultipleLabels(values, items, itemToStringLabel) {
	return values.map((value) => resolveSelectedLabel(value, items, itemToStringLabel));
}
/**
* The value after an item is picked. A single list takes the item's value; a multiple list adds it, or removes it when it is already
* selected. `selected` is the current value (an array for a multiple list).
*/
function pickValue(selected, itemValue, options) {
	if (!options.multiple) return itemValue;
	const current = Array.isArray(selected) ? selected : [];
	return options.isSelected ? removeItem(current, itemValue, options.equal) : [...current, itemValue];
}
/** Whether `itemValue` is selected in `selected` (a list value for a multiple list). */
function isValueSelected(selected, itemValue, options) {
	if (options.multiple) return Array.isArray(selected) && selectedValueIncludes(selected, itemValue, options.equal);
	return compareItemEquality(itemValue, selected, options.equal);
}
/** The index (in registration order) a closed list starts its highlight on: the last selected item of a multiple list, the selected item of a single one, else -1. */
function selectedIndexOf(itemValues, selected, options) {
	if (options.multiple) {
		const list = Array.isArray(selected) ? selected : [];
		const last = list[list.length - 1];
		return list.length === 0 || last === void 0 ? -1 : findItemIndex(itemValues, last, options.equal);
	}
	return findItemIndex(itemValues, selected, options.equal);
}
/** The arrow key on a closed select's trigger that opens it (APG select-only combobox: Alt+↓ and Alt+↑ open it as well). */
function listboxTriggerKey(event) {
	if (event.ctrlKey || event.metaKey || event.shiftKey) return null;
	if (event.key === "ArrowDown") return "ArrowDown";
	if (event.key === "ArrowUp") return "ArrowUp";
	return null;
}
/**
* Where the highlight lands on open. A selected item always (APG: the listbox opens on the selected option, and an aligned popup shows it over
* the trigger); with none, the key that opened it says (↓ the first item, ↑ the last), Enter and Space open on the first, and a pointer opens
* with nothing highlighted.
*/
function listboxFocusOnOpen(facts) {
	if (facts.hasSelected) return "selected";
	if (facts.key === "ArrowUp") return "last";
	if (facts.key === "ArrowDown") return "first";
	return facts.method === "keyboard" ? "first" : "none";
}
/**
* The command for `event` in an open list, or null when the list leaves the key alone (Tab and Escape are the layer's, a typed character is the
* typeahead's). ↑ and ↓ move, Home and End jump to the ends, PageUp and PageDown jump a page (APG), Enter and Space activate.
*/
function listboxKeyCommand(event, context = {}) {
	if (event.ctrlKey || event.metaKey) return null;
	if (event.altKey) return event.key === "ArrowUp" && !event.shiftKey ? { kind: "commit" } : null;
	if (event.shiftKey) return null;
	if (event.key === "Enter") return {
		kind: "activate",
		key: "Enter"
	};
	if (event.key === " ") return context.spaceActivates === false ? null : {
		kind: "activate",
		key: "Space"
	};
	const move = listMove(event, {
		orientation: "vertical",
		dir: context.dir
	});
	return move === null ? null : {
		kind: "move",
		move
	};
}
/**
* The index a move lands on from `current` (-1: nothing highlighted), or null when it stays. With `loopThroughNone` -1 is also an answer:
* "back to the input, nothing highlighted".
*/
function listboxMoveIndex(move, current, options) {
	const { count, loop = false, loopThroughNone = false, isDisabled, disabled = "focusable", pageSize } = options;
	if (loopThroughNone && count > 0 && current >= 0 && (move === "next" || move === "down" || move === "right" || move === "prev" || move === "up" || move === "left")) {
		const landed = listIndex(move, current, {
			count,
			loop: false,
			isDisabled,
			disabled,
			pageSize
		});
		return landed === null ? -1 : landed;
	}
	return listIndex(move, current, {
		count,
		loop,
		isDisabled,
		disabled,
		pageSize
	});
}
/**
* The index a grid move (`left`, `right`, `up`, `down`, the page moves) lands on from `current` (-1: nothing highlighted), or null when it stays. Rows are `columns` items
* wide; ← and → stop at a row's ends, ↑ and ↓ keep the column. With `loopThroughNone` ↑ off the first row and ↓ off the last row land on -1 (the input), and from -1 ↓
* is the first item and ↑ the last.
*/
function listboxGridMoveIndex(move, current, options) {
	const { count, columns, loop = false, loopThroughNone = false, isDisabled, disabled = "focusable", pageRows } = options;
	if (count <= 0) return null;
	if (current < 0) return move === "up" || move === "pagePrev" ? gridIndex("last", 0, {
		count,
		columns,
		isDisabled,
		disabled
	}) : gridIndex("first", 0, {
		count,
		columns,
		isDisabled,
		disabled
	});
	const landed = gridIndex(move, current, {
		count,
		columns,
		loop,
		isDisabled,
		disabled,
		pageRows
	});
	if (landed === null && loopThroughNone && (move === "up" || move === "down")) return -1;
	return landed;
}
/** One list's typeahead: `createTypeahead` of the roving maths, so every list searches the same way. */
function createListboxTypeahead(options) {
	return createTypeahead(options);
}
/** A press on a select's trigger let go over an item before this long (ms) is a click on the trigger, not a choice, when an item was already selected. */
const LISTBOX_UNSELECTED_RELEASE_DELAY_MS = 200;
/** The same for the selected item itself, which the pointer rests on when the list opens aligned over the trigger. */
const LISTBOX_SELECTED_RELEASE_DELAY_MS = 400;
/**
* Whether letting go of the pointer button over an item chooses it (press the trigger, drag onto an item, release). The release that ends the
* click which opened the list must not choose what lies under it: the unselected items wait 200 ms and the selected one 400 ms (the pointer
* is at rest on it when the popup opens aligned), and a list with no selected item waits 400 ms for all of them (Base UI's windows).
*/
function releaseChooses(facts) {
	if (!facts.hasSelectedItem) return facts.elapsed >= 400;
	return facts.itemSelected ? facts.elapsed >= 400 : facts.elapsed >= 200;
}
const filterCache = /* @__PURE__ */ new Map();
function localeKey(locale) {
	if (locale == null) return "";
	if (Array.isArray(locale)) return locale.map((value) => localeKey(value)).join(",");
	return String(locale);
}
function itemText(item, itemToString) {
	return stringifyAsLabel(item, itemToString);
}
/**
* The matchers `Combobox.useFilter` and `Autocomplete.useFilter` hand out: `Intl.Collator` comparison, so "cafe" finds "Café" and "ss" finds "straße"
* where the locale says so. One collator per option set is created and kept.
*/
function createListboxFilter(options = {}) {
	const merged = {
		usage: "search",
		sensitivity: "base",
		ignorePunctuation: true,
		...Object.fromEntries(Object.entries(options).filter(([, value]) => value !== void 0))
	};
	const cacheKey = `${localeKey(options.locale)}|${JSON.stringify(merged)}`;
	const cached = filterCache.get(cacheKey);
	if (cached) return cached;
	const collator = new Intl.Collator(options.locale, merged);
	const filter = {
		contains(item, query, itemToString) {
			if (!query) return true;
			const text = itemText(item, itemToString);
			for (let i = 0; i <= text.length - query.length; i += 1) if (collator.compare(text.slice(i, i + query.length), query) === 0) return true;
			return false;
		},
		startsWith(item, query, itemToString) {
			if (!query) return true;
			return collator.compare(itemText(item, itemToString).slice(0, query.length), query) === 0;
		},
		endsWith(item, query, itemToString) {
			if (!query) return true;
			const text = itemText(item, itemToString);
			return text.length >= query.length && collator.compare(text.slice(text.length - query.length), query) === 0;
		},
		exact(item, query, itemToString) {
			if (!query) return true;
			return collator.compare(itemText(item, itemToString), query) === 0;
		}
	};
	filterCache.set(cacheKey, filter);
	return filter;
}
/** The default filter of a multiple combobox and an autocomplete: `contains` under the collator, over the item's label. A missing item matches nothing. */
function createCollatorItemFilter(filter, itemToStringLabel) {
	return (item, query) => item == null ? false : filter.contains(item, query, itemToStringLabel);
}
/**
* The default filter of a single combobox: everything matches while the query is empty or is exactly the selected item's label (so reopening a filled
* combobox shows the whole list, not just the chosen item), else `contains`.
*/
function createSingleSelectionFilter(filter, itemToStringLabel, selectedValue) {
	return (item, query) => {
		if (item == null) return false;
		if (!query) return true;
		const toString = itemToStringLabel;
		const selected = selectedValue != null ? itemText(selectedValue, toString) : "";
		if (selected && filter.contains(selected, query) && selected.length === query.length) return true;
		return filter.contains(item, query, toString);
	};
}
/** The filter `Combobox.useFilter` returns: `multiple` filters by `contains` alone, a single one by the single-selection rule for `value`. */
function createComboboxFilter(options) {
	const { multiple = false, value, ...collator } = options;
	const core = createListboxFilter(collator);
	const contains = (item, query, itemToString) => {
		const toString = itemToString;
		return (multiple ? createCollatorItemFilter(core, toString) : createSingleSelectionFilter(core, toString, value))(item, query);
	};
	return {
		contains,
		startsWith: core.startsWith,
		endsWith: core.endsWith,
		exact: core.exact
	};
}
/**
* Whether the filter is skipped: a single combobox that has not been typed in since it opened, whose input still reads exactly the selected item's label,
* lists everything (the query is the chosen value, not a search).
*/
function shouldBypassFiltering(facts) {
	const { single, queryChangedAfterOpen, query, selectedLabel, filter } = facts;
	return single && !queryChangedAfterOpen && query !== "" && selectedLabel !== "" && selectedLabel.length === query.length && filter.contains(selectedLabel, query);
}
function filterListboxItems(items, query, options) {
	const { filter, itemToStringLabel, limit = -1 } = options;
	const keep = (item) => query === "" || filter === null ? true : filter(item, query, itemToStringLabel);
	if (isGroupedItems(items)) {
		const result = [];
		let count = 0;
		for (const group of items) {
			if (limit > -1 && count >= limit) break;
			const candidates = group.items.filter(keep);
			if (candidates.length === 0) continue;
			const taken = candidates.slice(0, limit > -1 ? limit - count : Infinity);
			if (taken.length > 0) {
				result.push({
					...group,
					items: taken
				});
				count += taken.length;
			}
		}
		return result;
	}
	if (query === "" || filter === null) return limit > -1 ? items.slice(0, limit) : items;
	const result = [];
	for (const item of items) {
		if (limit > -1 && result.length >= limit) break;
		if (keep(item)) result.push(item);
	}
	return result;
}
/**
* The command for `event` on a combobox input, or null when the input keeps the key (typing, the caret keys: Home and End stay the caret's, Escape is the
* layer's, Tab leaves). ↓ and ↑ open a closed list and move through an open one, PageDown and PageUp jump a page, Enter chooses the highlighted item. Ctrl, Meta and
* Shift keys are the input's; Alt+↓ opens without moving the highlight.
*/
function listboxInputKeyCommand(event, context) {
	if (event.ctrlKey || event.metaKey || event.shiftKey) return null;
	if (event.altKey) return event.key === "ArrowDown" && !context.open ? {
		kind: "open",
		focus: "none"
	} : null;
	if (event.key === "Enter") return context.open ? context.highlighted ? { kind: "choose" } : { kind: "close" } : null;
	if (context.grid && context.open) {
		const gridKey = gridMove(event, { dir: context.dir });
		if (gridKey === null || gridKey === "rowStart" || gridKey === "rowEnd" || gridKey === "gridStart" || gridKey === "gridEnd") return null;
		if ((gridKey === "left" || gridKey === "right") && !context.highlighted) return null;
		return {
			kind: "move",
			move: gridKey
		};
	}
	const move = listMove(event, {
		orientation: "vertical",
		dir: context.dir,
		homeEnd: false
	});
	if (move === null) return null;
	if (context.open) return {
		kind: "move",
		move
	};
	if (move !== "next" && move !== "prev") return null;
	if (context.highlightOnOpen === "none") return {
		kind: "open",
		focus: "none"
	};
	return {
		kind: "open",
		focus: listboxFocusOnOpen({
			hasSelected: context.hasSelected === true,
			key: move === "next" ? "ArrowDown" : "ArrowUp",
			method: "keyboard"
		})
	};
}
/** The chip command for `event` on the input: ← (→ in RTL) at the start of the text goes to the last chip, Backspace on an empty input removes it. */
function chipInputKeyCommand(event, context) {
	if (context.chipCount === 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return null;
	const towardChips = context.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
	if (event.key === towardChips && context.caretAtStart) return {
		kind: "focus-chip",
		index: context.chipCount - 1
	};
	if (event.key === "Backspace" && context.empty) return { kind: "remove-last" };
	return null;
}
/** The chip that is focused after `index` of `count` chips is removed: the one that took its place, else the one before it, else the input (null). */
function chipFocusAfterRemoval(index, count) {
	const remaining = count - 1;
	const next = index >= remaining ? remaining - 1 : index;
	return next >= 0 ? next : null;
}
/**
* The command for `event` on the chip at `context.index`: ← and → move between chips (mirrored in RTL), past either end focus returns to the input; Backspace and Delete
* remove it; ↓ and ↑ open the list; Enter, Space and a printable character return to the input.
*/
function chipKeyCommand(event, context) {
	const { index, count, dir } = context;
	if (event.ctrlKey || event.metaKey || event.altKey) return null;
	const left = event.key === "ArrowLeft";
	const right = event.key === "ArrowRight";
	if (left || right) return {
		kind: "focus",
		index: (dir === "rtl" ? right : left) ? index > 0 ? index - 1 : null : index < count - 1 ? index + 1 : null
	};
	if (event.key === "Backspace" || event.key === "Delete") return {
		kind: "remove",
		next: chipFocusAfterRemoval(index, count)
	};
	if (event.key === "ArrowDown" || event.key === "ArrowUp") return { kind: "open" };
	if (event.key === "Enter" || event.key === " " || [...event.key].length === 1) return { kind: "to-input" };
	return null;
}
/**
* What a mode means: `inline` is whether the input temporarily shows the highlighted item (inline completion), `filtered` whether the list is narrowed by what
* was typed (`list` and `both`; `inline` and `none` list everything).
*/
function autocompleteModeFlags(mode) {
	return {
		inline: mode === "inline" || mode === "both",
		filtered: mode === "list" || mode === "both"
	};
}
/** The text the input shows for a highlighted item of an inline autocomplete: its label, or nothing when nothing is highlighted (the typed text comes back). */
function inlineCompletionText(highlightedValue, itemToStringValue) {
	return highlightedValue == null ? "" : stringifyAsLabel(highlightedValue, itemToStringValue);
}
//#endregion
export { LISTBOX_SELECTED_RELEASE_DELAY_MS, LISTBOX_UNSELECTED_RELEASE_DELAY_MS, autocompleteModeFlags, chipFocusAfterRemoval, chipInputKeyCommand, chipKeyCommand, compareItemEquality, createCollatorItemFilter, createComboboxFilter, createListboxFilter, createListboxTypeahead, createSingleSelectionFilter, defaultItemEquality, filterListboxItems, findItemIndex, flattenListboxItems, hasNullItemLabel, hasSelectedValue, inlineCompletionText, isGroupedItems, isValueSelected, listboxFocusOnOpen, listboxGridMoveIndex, listboxInputKeyCommand, listboxKeyCommand, listboxMoveIndex, listboxTriggerKey, pickValue, releaseChooses, removeItem, resolveMultipleLabels, resolveSelectedLabel, selectedIndexOf, selectedValueIncludes, serializeValue, shouldBypassFiltering, stringifyAsLabel, stringifyAsValue };
