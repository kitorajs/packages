"use client";
import { SpreadsheetStore } from "../core/store.js";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
//#region src/react/store-hooks.ts
/** A store that lives as long as the component; `init` is read once. See `SpreadsheetControl` for controlled cells. */
function useSpreadsheet(init, control = {}) {
	const { cells, onCellsChange, onChange } = control;
	const [store] = useState(() => {
		const base = typeof init === "function" ? init() : init;
		return new SpreadsheetStore(cells === void 0 ? base : {
			...base,
			cells
		});
	});
	/** The cells object the sheet last matched: what the host passed, or what we last reported. */
	const synced = useRef(cells);
	const callbacks = useRef({
		onCellsChange,
		onChange
	});
	useEffect(() => {
		callbacks.current = {
			onCellsChange,
			onChange
		};
	}, [onCellsChange, onChange]);
	useEffect(() => store.subscribeChanges((change) => {
		if (change.source === "load") return;
		callbacks.current.onChange?.(change);
		const report = callbacks.current.onCellsChange;
		if (!report) return;
		const next = store.toCells();
		synced.current = next;
		report(next, change);
	}), [store]);
	useEffect(() => {
		if (cells === void 0 || cells === synced.current) return;
		synced.current = cells;
		store.load(cells);
	}, [store, cells]);
	return store;
}
/** The store's current snapshot; re-renders on every change. */
function useSheetState(store) {
	return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
/** The context `SpreadsheetProvider` fills with its store and grid handle; read it with `useSpreadsheetContext`. */
const SpreadsheetContext = /* @__PURE__ */ createContext(null);
/** The surrounding `<SpreadsheetProvider>`'s store and grid handle. Throws outside one. */
function useSpreadsheetContext() {
	const ctx = useContext(SpreadsheetContext);
	if (!ctx) throw new Error("useSpreadsheetContext: wrap the part in <SpreadsheetProvider> or <Spreadsheet.Root>");
	return ctx;
}
/** The surrounding provider's store and its live snapshot, for a part of your own. */
function useSpreadsheetState() {
	const { store, api } = useSpreadsheetContext();
	return {
		store,
		state: useSheetState(store),
		api
	};
}
//#endregion
export { SpreadsheetContext, useSheetState, useSpreadsheet, useSpreadsheetContext, useSpreadsheetState };
