"use client";
import { initialPresence, isMounted, presenceAttributes, presenceEventFor, presenceReduce } from "../core/presence.js";
import { afterNextFrame, runAfterAnimations } from "../dom/animation.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
//#region src/react/presence.ts
/**
* `runAfterAnimations`, except that an engine without the Web Animations API (jsdom) has nothing that can be running and
* finishes at once, as Base UI does: a lifecycle there closes in the commit that asked for it.
*/
function whenSettled(el, done) {
	if (typeof el.getAnimations !== "function") {
		done();
		return () => {};
	}
	return runAfterAnimations(el, done);
}
/** Keeps an element mounted through its exit animation and writes `data-starting-style` / `data-ending-style` the way Base UI does. */
function usePresence(open, options = {}) {
	const [state, setState] = useState(() => initialPresence(open));
	const [element, setElement] = useState(null);
	const holdOnExit = options.holdOnExit ?? false;
	const onComplete = useRef(options.onOpenChangeComplete);
	useIsoLayoutEffect(() => {
		onComplete.current = options.onOpenChangeComplete;
	});
	const event = presenceEventFor(state, open);
	if (event !== null) setState(presenceReduce(state, event));
	useIsoLayoutEffect(() => {
		if (state !== "starting") return void 0;
		return afterNextFrame(() => setState((current) => presenceReduce(current, "entered")));
	}, [state]);
	useIsoLayoutEffect(() => {
		if (state !== "open" || !open || !element) return void 0;
		return whenSettled(element, () => onComplete.current?.(true));
	}, [
		state,
		open,
		element
	]);
	useIsoLayoutEffect(() => {
		if (state !== "ending" || holdOnExit) return void 0;
		const el = element;
		const finish = () => {
			setState((current) => presenceReduce(current, "exited"));
			onComplete.current?.(false);
		};
		if (!el) {
			finish();
			return;
		}
		let sync = true;
		const cancel = whenSettled(el, () => {
			if (sync) finish();
			else flushSync(finish);
		});
		sync = false;
		return cancel;
	}, [
		state,
		element,
		holdOnExit
	]);
	const stateRef = useRef(state);
	stateRef.current = state;
	const unmount = useCallback(() => {
		if (stateRef.current !== "ending") return false;
		setState((current) => presenceReduce(current, "exited"));
		onComplete.current?.(false);
		return true;
	}, []);
	const ref = useCallback((el) => {
		setElement(el);
	}, []);
	return useMemo(() => ({
		mounted: isMounted(state),
		state,
		unmount,
		ref,
		props: presenceAttributes(state)
	}), [
		state,
		unmount,
		ref
	]);
}
//#endregion
export { usePresence };
