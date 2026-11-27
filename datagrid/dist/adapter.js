//#region src/adapter.ts
/** Reads an adapter's capabilities from the methods and config it provides; pagination is cursor-only unless the adapter declares otherwise. */
function inspectCapabilities(adapter) {
	const cursorPagination = adapter.pagination?.cursor ?? true;
	const offsetPagination = adapter.pagination?.offset ?? false;
	return {
		updateRow: typeof adapter.updateRow === "function",
		deleteRow: typeof adapter.deleteRow === "function",
		duplicateRow: typeof adapter.duplicateRow === "function",
		bulkUpdate: typeof adapter.bulkUpdate === "function",
		bulkDelete: typeof adapter.bulkDelete === "function",
		moveRow: typeof adapter.moveRow === "function",
		bulkMoveRows: typeof adapter.bulkMoveRows === "function",
		loadChildren: typeof adapter.loadChildren === "function",
		filtering: !!adapter.filterFields?.length,
		sorting: !!adapter.sortOptions?.length,
		search: !!adapter.search,
		cursorPagination,
		offsetPagination,
		subscribe: typeof adapter.subscribe === "function"
	};
}
//#endregion
export { inspectCapabilities };
