"use client";
import { createEditHistory } from "./state/edit-history.js";
import { inspectCapabilities } from "./adapter.js";
import { buildWhere } from "./filters/build-where.js";
import { useDataGridUI } from "./ui-provider.js";
import * as React from "react";
import { createAnnouncer } from "@kitora/keyboard";
import { jsx } from "react/jsx-runtime";
//#region src/provider.tsx
/**
* <DataGridProvider> — the data layer.
*
*   • Reads UI state (search / filters / sort / pagination) from
*     `useDataGridUI()` to assemble a `DataGridQuery` on every change.
*   • Calls `adapter.load(query)` and exposes `rows / pageInfo /
*     totalCount / loading / fetching` via `useDataGrid()`.
*   • Wraps adapter mutators with optimistic snapshot/rollback (default
*     on; `<DataGridProvider optimistic={false}>` opts out).
*   • Exposes `fetchAll(options)` — cursor-paginates every row matching
*     the current query (used by the export button).
*
* Pagination — three modes, one provider:
*
*   paged   (default) → cursor first/after/last/before. ui.pagination.cursor
*                       drives each step. Default UI: <DataGridPagination>.
*   infinite          → cursor too, but provider tracks top + bottom cursors
*                       independently and appends/prepends. UI hooks via
*                       `infinite.loadMore('up' | 'down')`. Default UI:
*                       <DataGridInfiniteAnchor direction>.
*   numbered          → adapter accepts { offset, limit }. Provider tracks
*                       1-indexed `page` + derives offset. Total pages from
*                       totalCount / pageSize. Default UI:
*                       <DataGridNumberedPagination>.
*
* Capability-mismatch guard runs at mount: if `paginationMode` requires a
* shape the adapter didn't declare (via `adapter.pagination`), the
* provider throws a named error rather than producing empty pages.
*
* For the full pagination story (every UI primitive + the unified hook),
* see `state/use-pagination.ts` and the `/docs/datagrid/pagination` page.
*
* Composition order:
*   <DataGridUIProvider>
*     <DataGridProvider adapter={...}>
*       {feature components}
*
* The datagrid "Getting started" docs page (/kits/datagrid/docs/getting-started) explains this split.
*/
const DataGridContext = /* @__PURE__ */ React.createContext(null);
/** Loads rows from an adapter and shares them, paging and mutators with every grid part below it. Place it inside a `DataGridUIProvider`. */
function DataGridProvider({ adapter, optimistic = true, paginationMode = "paged", history = true, children }) {
	return /* @__PURE__ */ jsx(DataGridProviderInner, {
		adapter,
		optimistic,
		paginationMode,
		history,
		children
	});
}
function DataGridProviderInner({ adapter, optimistic = true, paginationMode = "paged", history = true, children }) {
	const ui = useDataGridUI();
	const capabilities = React.useMemo(() => inspectCapabilities(adapter), [adapter]);
	const getRowId = React.useCallback((row) => adapter.getRowId?.(row) ?? String(row.id ?? ""), [adapter]);
	const [rows, setRows] = React.useState([]);
	const [pageInfo, setPageInfo] = React.useState({});
	const [totalCount, setTotalCount] = React.useState(null);
	const [loading, setLoading] = React.useState(true);
	const [fetching, setFetching] = React.useState(false);
	/** True until the first page has been applied (see `refresh`). */
	const firstLoadRef = React.useRef(true);
	const questionRef = React.useRef(null);
	const askedRef = React.useRef(0);
	const settledRef = React.useRef(0);
	const [topCursor, setTopCursor] = React.useState(null);
	const [bottomCursor, setBottomCursor] = React.useState(null);
	const [hasPrev, setHasPrev] = React.useState(false);
	const [hasNext, setHasNext] = React.useState(false);
	const [loadingUp, setLoadingUp] = React.useState(false);
	const [loadingDown, setLoadingDown] = React.useState(false);
	const numberedPage = Math.max(1, ui.pagination.page);
	const setUiPagination = ui.setPagination;
	const setNumberedPage = React.useCallback((next) => {
		setUiPagination((p) => ({
			...p,
			page: typeof next === "function" ? next(Math.max(1, p.page)) : next
		}));
	}, [setUiPagination]);
	React.useEffect(() => {
		if (paginationMode === "numbered" && !capabilities.offsetPagination) throw new Error("[DataGridProvider] paginationMode=\"numbered\" requires the adapter to declare `pagination: { offset: true }`. The current adapter only supports cursor pagination (first/after/last/before). Either switch to paginationMode=\"paged\" / \"infinite\", or add offset/limit support to the adapter's load() method and set pagination.offset to true.");
		if ((paginationMode === "paged" || paginationMode === "infinite") && !capabilities.cursorPagination) throw new Error(`[DataGridProvider] paginationMode="${paginationMode}" requires the adapter to support cursor pagination (first/after/last/before). The current adapter only accepts offset/limit. Either switch to paginationMode="numbered", or add cursor support to the adapter and set pagination.cursor to true.`);
	}, [
		paginationMode,
		capabilities.cursorPagination,
		capabilities.offsetPagination
	]);
	const refreshRef = React.useRef(async () => {});
	const buildCurrentWhere = React.useCallback(() => {
		return adapter.filterFields || adapter.search ? buildWhere({
			filters: ui.filters,
			fields: adapter.filterFields ?? [],
			search: {
				value: ui.search,
				config: adapter.search
			}
		}) : void 0;
	}, [
		adapter,
		ui.filters,
		ui.search
	]);
	const buildCurrentOrderBy = React.useCallback(() => {
		return ui.sort.map((s) => ({
			field: s.fieldId,
			direction: s.direction === "asc" ? "ASC" : "DESC"
		}));
	}, [ui.sort]);
	const refresh = React.useCallback(async () => {
		if (questionRef.current && questionRef.current !== refresh) return questionRef.current();
		const where = buildCurrentWhere();
		const orderBy = buildCurrentOrderBy();
		const baseQ = {
			search: ui.search,
			searchColumnIds: ui.searchColumnIds ?? void 0,
			filters: ui.filters,
			sort: ui.sort,
			where,
			orderBy
		};
		let q;
		if (paginationMode === "infinite") q = {
			...baseQ,
			first: ui.pageSize,
			last: null,
			after: null,
			before: null
		};
		else if (paginationMode === "numbered") q = {
			...baseQ,
			first: null,
			last: null,
			after: null,
			before: null,
			offset: Math.max(0, (numberedPage - 1) * ui.pageSize),
			limit: ui.pageSize
		};
		else q = {
			...baseQ,
			first: ui.pagination.direction === "forward" ? ui.pageSize : null,
			last: ui.pagination.direction === "backward" ? ui.pageSize : null,
			after: ui.pagination.direction === "forward" ? ui.pagination.cursor : null,
			before: ui.pagination.direction === "backward" ? ui.pagination.cursor : null
		};
		setFetching(true);
		const asked = ++askedRef.current;
		/** Whether the grid asks something else by now, or a later ask has settled; claims the grid for this one if not. */
		const isOutdated = () => {
			if (questionRef.current !== refresh || asked < settledRef.current) return true;
			settledRef.current = asked;
			return false;
		};
		let result;
		try {
			result = await Promise.resolve(adapter.load(q));
		} catch (error) {
			if (isOutdated()) return;
			setLoading(false);
			setFetching(false);
			throw error;
		}
		if (isOutdated()) return;
		const apply = () => {
			setRows(result.rows);
			setPageInfo(result.pageInfo ?? {});
			setTotalCount(result.totalCount ?? null);
			if (paginationMode === "infinite") {
				setTopCursor(result.pageInfo?.startCursor ?? null);
				setBottomCursor(result.pageInfo?.endCursor ?? null);
				setHasPrev(!!result.pageInfo?.hasPreviousPage);
				setHasNext(!!result.pageInfo?.hasNextPage);
			}
			setLoading(false);
			setFetching(false);
		};
		if (firstLoadRef.current) {
			firstLoadRef.current = false;
			React.startTransition(apply);
		} else apply();
	}, [
		adapter,
		paginationMode,
		numberedPage,
		buildCurrentWhere,
		buildCurrentOrderBy,
		ui.search,
		ui.searchColumnIds,
		ui.filters,
		ui.sort,
		ui.pageSize,
		ui.pagination.cursor,
		ui.pagination.direction
	]);
	refreshRef.current = refresh;
	const rollbackRef = React.useRef({
		rows,
		pageInfo,
		totalCount
	});
	rollbackRef.current = {
		rows,
		pageInfo,
		totalCount
	};
	React.useEffect(() => {
		questionRef.current = refresh;
		refresh();
	}, [refresh]);
	const loadMore = React.useCallback(async (direction) => {
		if (paginationMode !== "infinite") return;
		if (direction === "up") {
			if (!hasPrev || loadingUp || !topCursor) return;
		} else if (!hasNext || loadingDown || !bottomCursor) return;
		const where = buildCurrentWhere();
		const orderBy = buildCurrentOrderBy();
		const q = {
			search: ui.search,
			searchColumnIds: ui.searchColumnIds ?? void 0,
			filters: ui.filters,
			sort: ui.sort,
			where,
			orderBy,
			first: direction === "down" ? ui.pageSize : null,
			last: direction === "up" ? ui.pageSize : null,
			after: direction === "down" ? bottomCursor : null,
			before: direction === "up" ? topCursor : null
		};
		if (direction === "up") setLoadingUp(true);
		else setLoadingDown(true);
		const question = questionRef.current;
		const settled = settledRef.current;
		try {
			const result = await Promise.resolve(adapter.load(q));
			if (questionRef.current !== question || settledRef.current !== settled) return;
			const incoming = result.rows;
			setRows((prev) => {
				const seen = new Set(prev.map((r) => getRowId(r)));
				const merged = incoming.filter((r) => !seen.has(getRowId(r)));
				return direction === "down" ? [...prev, ...merged] : [...merged, ...prev];
			});
			setPageInfo(result.pageInfo ?? {});
			if (result.totalCount != null) setTotalCount(result.totalCount);
			if (direction === "down") {
				setBottomCursor(result.pageInfo?.endCursor ?? bottomCursor);
				setHasNext(!!result.pageInfo?.hasNextPage);
			} else {
				setTopCursor(result.pageInfo?.startCursor ?? topCursor);
				setHasPrev(!!result.pageInfo?.hasPreviousPage);
			}
		} finally {
			if (direction === "up") setLoadingUp(false);
			else setLoadingDown(false);
		}
	}, [
		adapter,
		paginationMode,
		buildCurrentWhere,
		buildCurrentOrderBy,
		ui.search,
		ui.searchColumnIds,
		ui.filters,
		ui.sort,
		ui.pageSize,
		topCursor,
		bottomCursor,
		hasPrev,
		hasNext,
		loadingUp,
		loadingDown,
		getRowId
	]);
	const mutators = React.useMemo(() => {
		const out = {};
		/**
		* Snapshot rows + pageInfo + totalCount; restore on error.
		*
		* When `optimistic` is on, we already patched local state — skip the
		* post-mutation refresh entirely. Re-fetching everything just to get
		* the same data back (in-memory) cascades into a full re-render of
		* the body and looks like a multi-second hang on dense grids. Real
		* REST adapters that need a refresh (server-computed timestamps,
		* etc.) can call `refresh()` themselves or run with `optimistic={false}`.
		*/
		const withRollback = async (run) => {
			const snapshot = rollbackRef.current;
			try {
				await run();
				if (!optimistic) await refreshRef.current();
			} catch (err) {
				setRows(snapshot.rows);
				setPageInfo(snapshot.pageInfo);
				setTotalCount(snapshot.totalCount);
				throw err;
			}
		};
		if (adapter.updateRow) out.updateRow = async (rowId, patch) => {
			if (optimistic) setRows((prev) => prev.map((r) => getRowId(r) === rowId ? {
				...r,
				...patch
			} : r));
			await withRollback(() => Promise.resolve(adapter.updateRow(rowId, patch)));
		};
		if (adapter.deleteRow) out.deleteRow = async (rowId) => {
			if (optimistic) {
				setRows((prev) => prev.filter((r) => getRowId(r) !== rowId));
				setTotalCount((c) => c == null ? c : Math.max(0, c - 1));
			}
			await withRollback(() => Promise.resolve(adapter.deleteRow(rowId)));
		};
		if (adapter.duplicateRow) out.duplicateRow = async (rowId) => {
			await adapter.duplicateRow(rowId);
			await refreshRef.current();
		};
		if (adapter.bulkUpdate) out.bulkUpdate = async (ids, patch) => {
			if (optimistic) {
				const idSet = new Set(ids);
				setRows((prev) => prev.map((r) => idSet.has(getRowId(r)) ? {
					...r,
					...patch
				} : r));
			}
			await withRollback(() => Promise.resolve(adapter.bulkUpdate(ids, patch)));
		};
		if (adapter.bulkDelete) out.bulkDelete = async (ids) => {
			if (optimistic) {
				const idSet = new Set(ids);
				setRows((prev) => prev.filter((r) => !idSet.has(getRowId(r))));
				setTotalCount((c) => c == null ? c : Math.max(0, c - ids.length));
			}
			await withRollback(() => Promise.resolve(adapter.bulkDelete(ids)));
		};
		if (adapter.moveRow) out.moveRow = async (id, beforeId) => {
			await adapter.moveRow(id, beforeId);
			await refreshRef.current();
		};
		if (adapter.bulkMoveRows) out.bulkMoveRows = async (ids, beforeId) => {
			await adapter.bulkMoveRows(ids, beforeId);
			await refreshRef.current();
		};
		return out;
	}, [
		adapter,
		optimistic,
		getRowId
	]);
	const announcerRef = React.useRef(null);
	React.useEffect(() => () => {
		announcerRef.current?.release();
		announcerRef.current = null;
	}, []);
	const announce = React.useCallback((message) => {
		announcerRef.current ??= createAnnouncer();
		announcerRef.current.announce(message);
	}, []);
	const latestHistoryIo = React.useRef({
		update: mutators.updateRow,
		announce
	});
	latestHistoryIo.current = {
		update: mutators.updateRow,
		announce
	};
	const historyLimit = history === false ? 0 : (typeof history === "object" ? history.limit : void 0) ?? 100;
	const editHistory = React.useMemo(() => adapter.updateRow && historyLimit > 0 ? createEditHistory({
		limit: historyLimit,
		write: (rowId, patch) => {
			const update = latestHistoryIo.current.update;
			return update ? update(rowId, patch) : Promise.resolve();
		},
		onFailure: (message) => latestHistoryIo.current.announce(message)
	}) : null, [adapter, historyLimit]);
	const refreshAndForget = React.useCallback(async () => {
		editHistory?.clear();
		await refresh();
	}, [editHistory, refresh]);
	const fetchAll = React.useCallback(async ({ batchSize = 100, maxRows = Infinity, signal } = {}) => {
		const out = [];
		const where = adapter.filterFields || adapter.search ? buildWhere({
			filters: ui.filters,
			fields: adapter.filterFields ?? [],
			search: {
				value: ui.search,
				config: adapter.search
			}
		}) : void 0;
		const orderBy = ui.sort.map((s) => ({
			field: s.fieldId,
			direction: s.direction === "asc" ? "ASC" : "DESC"
		}));
		let after = null;
		while (out.length < maxRows) {
			if (signal?.aborted) break;
			const remaining = maxRows - out.length;
			const first = Number.isFinite(remaining) ? Math.min(batchSize, remaining) : batchSize;
			const result = await Promise.resolve(adapter.load({
				search: ui.search,
				filters: ui.filters,
				sort: ui.sort,
				where,
				orderBy,
				first,
				last: null,
				after,
				before: null
			}));
			out.push(...result.rows);
			if (!result.pageInfo?.hasNextPage || !result.pageInfo?.endCursor) break;
			after = result.pageInfo.endCursor;
		}
		return out;
	}, [
		adapter,
		ui.filters,
		ui.sort,
		ui.search
	]);
	const [childrenCache, setChildrenCache] = React.useState(() => /* @__PURE__ */ new Map());
	const childrenOf = React.useCallback((rowId) => {
		const v = childrenCache.get(rowId);
		if (v === void 0 || v === "loading") return null;
		return v;
	}, [childrenCache]);
	const loadChildrenFor = React.useCallback(async (rowId) => {
		if (!adapter.loadChildren) return;
		if (childrenCache.get(rowId) !== void 0) return;
		setChildrenCache((m) => new Map(m).set(rowId, "loading"));
		const res = await Promise.resolve(adapter.loadChildren(rowId));
		setChildrenCache((m) => new Map(m).set(rowId, res ?? []));
	}, [adapter, childrenCache]);
	const invalidateChildren = React.useCallback((rowId) => {
		setChildrenCache((m) => {
			const next = new Map(m);
			if (rowId === void 0) next.clear();
			else next.delete(rowId);
			return next;
		});
	}, []);
	React.useEffect(() => {
		if (typeof adapter.subscribe !== "function") return;
		const unsubscribe = adapter.subscribe({
			onUpsert: (row) => {
				setRows((prev) => {
					const rid = getRowId(row);
					let replaced = false;
					const next = prev.map((r) => {
						if (getRowId(r) === rid) {
							replaced = true;
							return row;
						}
						return r;
					});
					return replaced ? next : [...next, row];
				});
			},
			onRemove: (rowId) => {
				setRows((prev) => prev.filter((r) => getRowId(r) !== rowId));
			}
		});
		return () => {
			if (typeof unsubscribe === "function") unsubscribe();
		};
	}, [adapter, getRowId]);
	const value = {
		rows,
		pageInfo,
		totalCount,
		loading,
		fetching,
		paginationMode,
		infinite: React.useMemo(() => ({
			hasMore: {
				up: paginationMode === "infinite" && hasPrev,
				down: paginationMode === "infinite" && hasNext
			},
			loadingMore: {
				up: loadingUp,
				down: loadingDown
			},
			loadMore
		}), [
			paginationMode,
			hasPrev,
			hasNext,
			loadingUp,
			loadingDown,
			loadMore
		]),
		numbered: React.useMemo(() => {
			const isNumbered = paginationMode === "numbered";
			const computedTotalPages = totalCount == null ? Infinity : Math.max(1, Math.ceil((totalCount ?? 0) / Math.max(1, ui.pageSize)));
			const page = isNumbered ? numberedPage : 1;
			const totalPages = isNumbered ? computedTotalPages : 1;
			const clamp = (n) => Math.max(1, Math.min(Number.isFinite(totalPages) ? totalPages : n, n));
			return {
				page,
				totalPages,
				loading: fetching && isNumbered,
				hasPrev: isNumbered && page > 1,
				hasNext: isNumbered && (Number.isFinite(totalPages) ? page < totalPages : true),
				goPage: (n) => {
					if (!isNumbered) return;
					setNumberedPage(clamp(n));
				},
				goFirst: () => {
					if (!isNumbered) return;
					setNumberedPage(1);
				},
				goLast: () => {
					if (!isNumbered || !Number.isFinite(totalPages)) return;
					setNumberedPage(totalPages);
				},
				goPrev: () => {
					if (!isNumbered) return;
					setNumberedPage((p) => Math.max(1, p - 1));
				},
				goNext: () => {
					if (!isNumbered) return;
					setNumberedPage((p) => Number.isFinite(totalPages) ? Math.min(totalPages, p + 1) : p + 1);
				}
			};
		}, [
			paginationMode,
			numberedPage,
			setNumberedPage,
			totalCount,
			ui.pageSize,
			fetching
		]),
		capabilities,
		mutators,
		adapterRef: adapter,
		getRowId,
		refresh: refreshAndForget,
		history: editHistory,
		fetchAll,
		childrenOf,
		loadChildrenFor,
		invalidateChildren
	};
	return /* @__PURE__ */ jsx(DataGridContext.Provider, {
		value,
		children
	});
}
/** Reads the nearest `DataGridProvider`'s rows, paging state and mutators; throws outside one. */
function useDataGrid() {
	const ctx = React.useContext(DataGridContext);
	if (!ctx) throw new Error("useDataGrid() must be used inside <DataGridProvider>");
	return ctx;
}
//#endregion
export { DataGridProvider, useDataGrid };
