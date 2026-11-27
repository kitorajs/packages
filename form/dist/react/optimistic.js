"use client";
import { useSyncExternalStore } from "react";
//#region src/react/optimistic.ts
/** The list's current rows (pending ones flagged); re-renders on every change. */
function useOptimisticList(list) {
	return useSyncExternalStore(list.subscribe, list.get, list.get);
}
//#endregion
export { useOptimisticList };
