"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { FilterSearchInput } from "../filters/search-input.js";
import { jsx } from "react/jsx-runtime";
//#region src/ui/data-grid-search.tsx
/**
* Wired search input — reads `search` from the UI provider, placeholder
* from the adapter's `search.placeholder`. Hides itself entirely when the
* adapter doesn't expose `search`.
*/
function DataGridSearch({ placeholder, className, inputRef }) {
	const { adapterRef } = useDataGrid();
	const { search, setSearch } = useDataGridUI();
	if (!adapterRef.search) return null;
	return /* @__PURE__ */ jsx(FilterSearchInput, {
		value: search,
		onChange: setSearch,
		placeholder: placeholder ?? adapterRef.search.placeholder,
		className,
		inputRef
	});
}
//#endregion
export { DataGridSearch };
