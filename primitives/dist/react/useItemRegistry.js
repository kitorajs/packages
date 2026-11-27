"use client";
import { compareDocumentOrder } from "../dom/order.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import * as React from "react";
//#region src/react/useItemRegistry.ts
const sameEntries = (a, b) => a.length === b.length && a.every((entry, i) => entry.element === b[i]?.element && entry.meta === b[i]?.meta);
/** Create a registry (one per group). */
function useItemRegistry() {
	const items = React.useRef(/* @__PURE__ */ new Map());
	const [entries, setEntries] = React.useState([]);
	const getEntries = React.useCallback(() => [...items.current.values()].toSorted((a, b) => compareDocumentOrder(a.element, b.element)), []);
	const sync = React.useCallback(() => {
		const next = getEntries();
		setEntries((previous) => sameEntries(previous, next) ? previous : next);
	}, [getEntries]);
	const register = React.useCallback((element, meta) => {
		const entry = {
			element,
			meta
		};
		items.current.set(element, entry);
		sync();
		return () => {
			if (items.current.get(element) === entry) items.current.delete(element);
			sync();
		};
	}, [sync]);
	const getElements = React.useCallback(() => getEntries().map((entry) => entry.element), [getEntries]);
	const elements = React.useMemo(() => entries.map((entry) => entry.element), [entries]);
	return React.useMemo(() => ({
		entries,
		elements,
		getEntries,
		getElements,
		register
	}), [
		entries,
		elements,
		getEntries,
		getElements,
		register
	]);
}
/** Register an item with its group. Returns the ref callback for the item's element and its index (`-1` until registered). */
function useRegisteredItem(registry) {
	const [element, setElement] = React.useState(null);
	const register = registry?.register;
	useIsoLayoutEffect(() => element && register ? register(element, void 0) : void 0, [element, register]);
	return {
		ref: React.useCallback((next) => setElement(next), []),
		index: element && registry ? registry.elements.indexOf(element) : -1
	};
}
//#endregion
export { useItemRegistry, useRegisteredItem };
