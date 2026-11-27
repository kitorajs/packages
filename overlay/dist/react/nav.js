"use client";
import { EntryContext } from "./context.js";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
//#region src/react/nav.ts
/**
* A view stack for the enclosing overlay, starting at `initial`. Every open
* starts at `initial` again because the body mounts per open. Throws outside an
* overlay's content.
*/
function useOverlayNav(initial) {
	const ctx = useContext(EntryContext);
	if (!ctx) throw new Error("overlay: useOverlayNav() must be called inside an overlay's content");
	const { stack, id } = ctx;
	const views = useRef([initial]);
	const [shown, setShown] = useState(views.current);
	const set = useCallback((next) => {
		views.current = next;
		setShown(next);
	}, []);
	const back = useCallback(() => {
		if (views.current.length <= 1) return false;
		set(views.current.slice(0, -1));
		return true;
	}, [set]);
	const push = useCallback((view) => set([...views.current, view]), [set]);
	const reset = useCallback((view) => set([view]), [set]);
	useEffect(() => stack.get(id) ? stack.addStepBack(id, back) : void 0, [
		stack,
		id,
		back
	]);
	const top = shown.at(-1) ?? initial;
	return useMemo(() => ({
		view: top,
		depth: shown.length,
		canGoBack: shown.length > 1,
		push,
		back,
		reset
	}), [
		top,
		shown.length,
		push,
		back,
		reset
	]);
}
//#endregion
export { useOverlayNav };
