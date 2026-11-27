"use client";
import { createComboboxFilter, createListboxFilter } from "../../core/listbox.js";
import { useComboboxContext } from "./context.js";
import * as React from "react";
//#region src/react/combobox/use-filter.ts
/** The matchers of one collator: `contains`, `startsWith`, `endsWith` and `exact`. Stable while the options are. */
function useCoreFilter(options = {}) {
	const { locale, usage, sensitivity, ignorePunctuation, numeric, caseFirst } = options;
	return React.useMemo(() => createListboxFilter({
		locale,
		usage,
		sensitivity,
		ignorePunctuation,
		numeric,
		caseFirst
	}), [
		locale,
		usage,
		sensitivity,
		ignorePunctuation,
		numeric,
		caseFirst
	]);
}
/** The filter for a Combobox: with `multiple`, plain `contains`; otherwise `contains` that lists everything while the query is the chosen item's label. */
function useComboboxFilter(options = {}) {
	const { multiple = false, value, locale, usage, sensitivity, ignorePunctuation, numeric, caseFirst } = options;
	return React.useMemo(() => createComboboxFilter({
		multiple,
		value,
		locale,
		usage,
		sensitivity,
		ignorePunctuation,
		numeric,
		caseFirst
	}), [
		multiple,
		value,
		locale,
		usage,
		sensitivity,
		ignorePunctuation,
		numeric,
		caseFirst
	]);
}
/** The items the root listed after filtering and limiting (groups when `items` are groups). */
function useFilteredItems() {
	return useComboboxContext("useFilteredItems").filteredItems;
}
//#endregion
export { useComboboxFilter, useCoreFilter, useFilteredItems };
