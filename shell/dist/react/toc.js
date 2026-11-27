"use client";
import { buildTocTree, flattenToc, pickActiveHeading } from "../core/toc.js";
import { DEFAULT_TOC_SELECTOR, collectHeadings, observeHeadings, scrollToHeading } from "../dom/toc.js";
import { useControllableState } from "./controllable.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
//#region src/react/toc.ts
function resolveElement(target) {
	if (target === void 0 || target === null) return null;
	if (typeof target === "string") return typeof document === "undefined" ? null : document.querySelector(target);
	if ("current" in target) return target.current;
	return target;
}
function sameHeadings(a, b) {
	return a.length === b.length && a.every((h, i) => h.id === b[i]?.id && h.label === b[i]?.label && h.level === b[i]?.level);
}
/** See the file header. */
function useTableOfContents({ headings: given, container, selector = DEFAULT_TOC_SELECTOR, maxDepth, scrollRoot, offset = 0, activeId: activeProp, defaultActiveId = null, onActiveChange, smooth = true, updateHash = true } = {}) {
	const [read, setRead] = useState([]);
	const [active, setActive] = useControllableState({
		value: activeProp,
		defaultValue: defaultActiveId,
		onChange: onActiveChange
	});
	const headings = given ?? read;
	useEffect(() => {
		if (given) return void 0;
		const scope = resolveElement(container) ?? (typeof document === "undefined" ? null : document.body);
		if (!scope) return void 0;
		const update = () => {
			const next = collectHeadings(scope, selector).headings;
			setRead((prev) => sameHeadings(prev, next) ? prev : next);
		};
		update();
		if (typeof MutationObserver === "undefined") return void 0;
		const observer = new MutationObserver(update);
		observer.observe(scope, {
			childList: true,
			subtree: true,
			characterData: true
		});
		return () => observer.disconnect();
	}, [
		given,
		container,
		selector
	]);
	const tree = useMemo(() => buildTocTree(headings, maxDepth), [headings, maxDepth]);
	const flat = useMemo(() => flattenToc(tree), [tree]);
	const order = useMemo(() => flat.map((node) => node.id), [flat]);
	const activeRef = useRef(active);
	const setActiveRef = useRef(setActive);
	useEffect(() => {
		activeRef.current = active;
		setActiveRef.current = setActive;
	}, [active, setActive]);
	useEffect(() => {
		if (typeof document === "undefined") return void 0;
		const elements = order.map((id) => document.getElementById(id)).filter((el) => el !== null);
		return observeHeadings(elements, (positions) => {
			const next = pickActiveHeading(order, positions);
			if (next !== activeRef.current) setActiveRef.current(next);
		}, {
			root: resolveElement(scrollRoot),
			offset
		});
	}, [
		order,
		scrollRoot,
		offset
	]);
	return {
		headings,
		tree,
		flat,
		activeId: active,
		navigate: useCallback((id) => {
			if (typeof document === "undefined") return;
			setActive(id);
			if (!scrollToHeading(document, id, smooth, resolveElement(scrollRoot))) return;
			if (updateHash && typeof history !== "undefined") history.replaceState(history.state, "", `#${encodeURIComponent(id)}`);
		}, [
			setActive,
			smooth,
			updateHash,
			scrollRoot
		])
	};
}
//#endregion
export { useTableOfContents };
