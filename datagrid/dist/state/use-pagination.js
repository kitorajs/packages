"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import * as React from "react";
//#region src/state/use-pagination.ts
/**
* useDataGridPagination — the unified, mode-aware pagination hook.
*
* Returns a *discriminated union* keyed on `mode` so downstream code can
* branch type-safely:
*
*   const p = useDataGridPagination()
*   if (p.mode === 'paged')    p.goNext()                      // cursor step
*   if (p.mode === 'infinite') p.loadMore('down')              // sentinel append
*   if (p.mode === 'numbered') p.goPage(7)                     // offset jump
*
* Every default pagination component in the kit (`<DataGridPagination>`,
* `<DataGridInfiniteAnchor>`, `<DataGridNumberedPagination>`, …) is a
* thin wrapper over this hook. Replace any of them with your own UI —
* read the same state, dispatch the same actions, ship in ~20 lines.
*
* State sources by mode:
*
* | Mode      | State lives in              | Reset trigger                  |
* |-----------|-----------------------------|--------------------------------|
* | paged     | ui.pagination + grid.pageInfo | UI provider (cursor + dir)   |
* | infinite  | grid.infinite               | Provider (top + bottom cursor) |
* | numbered  | grid.numbered               | Provider (1-indexed page)      |
*
* In all three modes, filter / sort / search changes reset to the first
* page — the rule is enforced at the provider, not here.
*
* Why a discriminated union and not a flat shape with everything optional?
* Because TypeScript narrowing on `mode === 'paged'` gives you only the
* paged fields with no nullable spread — caller code stays clean. A flat
* shape would force `goPage?.(n)` everywhere even though it always exists
* in numbered mode.
*/
/** Reads the grid's pagination for its current mode, for building your own pagination UI; narrow on `mode`. */
function useDataGridPagination() {
	const grid = useDataGrid();
	const ui = useDataGridUI();
	return React.useMemo(() => {
		if (grid.paginationMode === "infinite") return {
			mode: "infinite",
			pageSize: ui.pageSize,
			hasMore: grid.infinite.hasMore,
			loadingMore: grid.infinite.loadingMore,
			loadMore: grid.infinite.loadMore,
			totalCount: grid.totalCount
		};
		if (grid.paginationMode === "numbered") return {
			mode: "numbered",
			page: grid.numbered.page,
			pageSize: ui.pageSize,
			totalPages: grid.numbered.totalPages,
			totalCount: grid.totalCount ?? 0,
			hasPrev: grid.numbered.hasPrev,
			hasNext: grid.numbered.hasNext,
			goPage: grid.numbered.goPage,
			goFirst: grid.numbered.goFirst,
			goLast: grid.numbered.goLast,
			goPrev: grid.numbered.goPrev,
			goNext: grid.numbered.goNext
		};
		const goNext = () => {
			if (!grid.pageInfo.hasNextPage || !grid.pageInfo.endCursor) return;
			ui.setPagination((p) => ({
				...p,
				direction: "forward",
				cursor: grid.pageInfo.endCursor ?? null,
				page: p.page + 1
			}));
		};
		const goPrev = () => {
			if (!grid.pageInfo.hasPreviousPage || !grid.pageInfo.startCursor) return;
			ui.setPagination((p) => ({
				...p,
				direction: "backward",
				cursor: grid.pageInfo.startCursor ?? null,
				page: Math.max(1, p.page - 1)
			}));
		};
		const goFirst = () => {
			ui.setPagination({
				direction: "forward",
				cursor: null,
				page: 1
			});
		};
		return {
			mode: "paged",
			pageSize: ui.pageSize,
			hasPrev: !!grid.pageInfo.hasPreviousPage,
			hasNext: !!grid.pageInfo.hasNextPage,
			goPrev,
			goNext,
			goFirst,
			pageInfo: grid.pageInfo,
			totalCount: grid.totalCount
		};
	}, [
		grid.paginationMode,
		grid.pageInfo,
		grid.totalCount,
		grid.infinite,
		grid.numbered,
		ui
	]);
}
//#endregion
export { useDataGridPagination };
