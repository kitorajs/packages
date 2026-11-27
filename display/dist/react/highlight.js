"use client";
import { highlightLines } from "../core/highlight.js";
import { isPendingHighlight } from "../core/adapters.js";
import { useDisplayAdapters } from "./adapters.js";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
//#region src/react/highlight.ts
const subscribeNothing = () => () => {};
/** True in the browser once hydrated (and in a client-only render); false on the server and in the hydration render. */
function useHydrated() {
	return useSyncExternalStore(subscribeNothing, () => true, () => false);
}
/**
* `code` highlighted as `language` by `highlighter` (default the one in scope: `DisplayProvider` / `HighlighterProvider`,
* else the built-in highlighter). Draws the fallback while the engine is pending and re-renders with the exact lines.
*/
function useHighlight(code, language, highlighter) {
	const scoped = useDisplayAdapters().highlighter;
	const engine = highlighter ?? scoped;
	const hydrated = useHydrated();
	const deferred = engine.lazy === true && !hydrated;
	const result = useMemo(() => deferred ? null : engine.highlight(code, language), [
		deferred,
		engine,
		code,
		language
	]);
	const pending = result === null || isPendingHighlight(result);
	const fallback = engine.fallback;
	const placeholder = useMemo(() => pending ? (fallback ?? highlightLines)(code, language) : null, [
		pending,
		fallback,
		code,
		language
	]);
	const [settled, setSettled] = useState(null);
	useEffect(() => {
		if (result === null || !isPendingHighlight(result)) return;
		let live = true;
		result.then((lines) => {
			if (live) setSettled({
				result,
				lines
			});
		}, () => {});
		return () => {
			live = false;
		};
	}, [result]);
	if (result !== null && !isPendingHighlight(result)) return {
		lines: result,
		exact: true
	};
	if (settled !== null && settled.result === result) return {
		lines: settled.lines,
		exact: true
	};
	return {
		lines: placeholder ?? [],
		exact: false
	};
}
//#endregion
export { useHighlight };
