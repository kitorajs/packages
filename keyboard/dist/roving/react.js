"use client";
import { createRoving, mountedItems } from "./dom.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/roving/react.ts
/** A source that forwards to whichever source the latest render passed (or the default when none). */
function forwardingSource(read, fallback) {
	const current = () => read() ?? fallback;
	return {
		count: () => current().count(),
		elementAt: (index) => current().elementAt(index),
		mounted: () => mountedItems(current()),
		indexOf: (element) => current().indexOf(element),
		isDisabled: (index) => current().isDisabled?.(index) ?? false,
		labelAt: (index) => current().labelAt?.(index) ?? "",
		reveal: (index) => current().reveal?.(index),
		idAt: (index) => current().idAt?.(index),
		indexOfId: (id) => current().indexOfId?.(id) ?? -1
	};
}
/** Binds roving focus to a container element (K61–K68, K74). */
function useRoving(options = {}) {
	const [element, setElement] = useState(null);
	const [roving, setRoving] = useState(null);
	const latest = useRef(options);
	latest.current = options;
	const typeahead = options.typeahead === void 0 ? "default" : typeof options.typeahead === "boolean" ? String(options.typeahead) : `timeout:${options.typeahead.timeout ?? ""}`;
	const structure = [
		options.mode,
		options.layout,
		options.orientation,
		options.dir,
		options.loop,
		options.flow,
		typeahead,
		options.homeEnd,
		options.disabled,
		options.pageSize,
		options.ownKeys,
		options.recover,
		typeof options.columns === "number" || options.columns === "auto" ? options.columns : "fn",
		options.source === void 0 ? "dom" : "custom",
		options.onActivate === void 0 ? "" : "activate"
	].join("|");
	const { keyTarget } = options;
	useEffect(() => {
		if (!element) return void 0;
		const initial = latest.current;
		const columns = initial.columns;
		const created = createRoving(element, {
			...initial,
			...initial.source === void 0 ? {} : { source: forwardingSource(() => latest.current.source, initial.source) },
			...typeof columns === "function" ? { columns: () => typeof latest.current.columns === "function" ? latest.current.columns() : 1 } : {},
			onActiveChange: (index) => latest.current.onActiveChange?.(index),
			...initial.onActivate === void 0 ? {} : { onActivate: (index, event) => latest.current.onActivate?.(index, event) }
		});
		setRoving(created);
		return () => {
			created.destroy();
			setRoving(null);
		};
	}, [
		element,
		structure,
		keyTarget
	]);
	return {
		ref: useCallback((next) => setElement(next), []),
		roving
	};
}
//#endregion
export { useRoving };
