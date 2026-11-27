"use client";
import { clampPage, paginationRange } from "../core/pagination.js";
import { useStableCallback } from "./useStableCallback.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { useControlled } from "./useControlled.js";
import * as React from "react";
//#region src/react/usePagination.ts
/** The page state and chip range of one pager. */
function usePagination(parameters) {
	const { totalPages, page: pageProp, defaultPage = 1, onPageChange, siblingCount, boundaryCount, disabled = false } = parameters;
	const [rawPage, setRawPage] = useControlled({
		controlled: pageProp,
		default: defaultPage,
		name: "usePagination",
		state: "page"
	});
	const page = clampPage(rawPage, totalPages);
	const known = Number.isFinite(totalPages);
	const hasPrevious = !disabled && page > 1;
	const hasNext = !disabled && (!known || page < totalPages);
	const setPage = useStableCallback((target, event, reason = "page-press") => {
		if (disabled) return;
		const next = clampPage(target, totalPages);
		if (next === page) return;
		const details = createChangeEventDetails(reason, event);
		onPageChange?.(next, details);
		if (details.isCanceled) return;
		setRawPage(next);
	});
	const previous = useStableCallback((event) => setPage(page - 1, event, "previous-press"));
	const next = useStableCallback((event) => setPage(page + 1, event, "next-press"));
	const first = useStableCallback((event) => setPage(1, event, "first-press"));
	const last = useStableCallback((event) => {
		if (known) setPage(totalPages, event, "last-press");
	});
	return {
		page,
		totalPages,
		items: React.useMemo(() => paginationRange({
			page,
			totalPages,
			siblingCount,
			boundaryCount
		}), [
			page,
			totalPages,
			siblingCount,
			boundaryCount
		]),
		hasPrevious,
		hasNext,
		disabled,
		setPage,
		previous,
		next,
		first,
		last
	};
}
//#endregion
export { usePagination };
