"use client";
import { searchDebounceOf } from "../types.js";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { FilterPicker } from "./filter-picker.js";
import { FilterPill } from "./filter-pill.js";
import { FilterSearchInput } from "./search-input.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
//#region src/filters/filter-bar.tsx
/**
* Reads `filterFields` + `search` config from the data adapter, conditions /
* search query from the UI provider, and renders search + filter picker +
* pills + Clear.
*/
function DataGridFilterBar({ pickerOpen: pickerOpenProp, onPickerOpenChange, pickerInitialField: pickerInitialFieldProp, onPickerInitialFieldConsumed, searchInputRef, rightSlot, hideSearch }) {
	const { adapterRef } = useDataGrid();
	const { search, setSearch, filters, addFilter, updateFilter, removeFilter, clearFilters, filterPickerOpen, setFilterPickerOpen, filterPickerInitialField, setFilterPickerInitialField } = useDataGridUI();
	const adapter = adapterRef;
	const fields = adapter.filterFields ?? [];
	const searchConfig = adapter.search;
	const hasFilters = filters.length > 0;
	const pickerOpen = pickerOpenProp ?? filterPickerOpen;
	const pickerInitialField = pickerInitialFieldProp ?? filterPickerInitialField;
	return /* @__PURE__ */ jsx("div", {
		className: "flex flex-col gap-2",
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-1.5",
			children: [
				searchConfig && !hideSearch && /* @__PURE__ */ jsx(FilterSearchInput, {
					value: search,
					onChange: setSearch,
					placeholder: searchConfig.placeholder,
					inputRef: searchInputRef,
					debounce: searchDebounceOf(searchConfig)
				}),
				fields.length > 0 && /* @__PURE__ */ jsx(FilterPicker, {
					fields,
					onAdd: addFilter,
					open: pickerOpen,
					onOpenChange: (o) => {
						setFilterPickerOpen(o);
						onPickerOpenChange?.(o);
					},
					initialField: pickerInitialField,
					onInitialFieldConsumed: () => {
						setFilterPickerInitialField(null);
						onPickerInitialFieldConsumed?.();
					}
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-1 flex-wrap items-center gap-1.5",
					children: [filters.map((cond) => {
						const field = fields.find((f) => f.id === cond.fieldId);
						if (!field) return null;
						return /* @__PURE__ */ jsx(FilterPill, {
							field,
							condition: cond,
							onUpdate: (c) => updateFilter(c.id, c),
							onRemove: () => removeFilter(cond.id)
						}, cond.id);
					}), hasFilters && /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "sm",
						onClick: clearFilters,
						className: "h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground",
						children: "Clear"
					})]
				}),
				rightSlot && /* @__PURE__ */ jsx("div", {
					className: "ms-auto min-w-0 max-w-full",
					children: rightSlot
				})
			]
		})
	});
}
//#endregion
export { DataGridFilterBar };
