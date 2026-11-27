"use client";
import { composedContains } from "../../dom/tabbable.js";
import { deepActiveElement } from "../../dom/focus.js";
import { matchesFocusVisible } from "../../dom/focus-visible.js";
import { useStableCallback } from "../useStableCallback.js";
import * as React from "react";
//#region src/react/toast/use-toast-viewport.ts
/** A toast viewport's pointer, focus and window rules: hovering or focusing it expands the stack and pauses the timers. Spread `props` on the viewport. */
function useToastViewportInteractions({ store, element, scope = "", isEmpty, hasEndingToasts, onExpandedChange }) {
	const [hovered, setHovered] = React.useState(false);
	const [focused, setFocusedState] = React.useState(false);
	const hoveredRef = React.useRef(false);
	const focusedRef = React.useRef(false);
	const touchActive = React.useRef(false);
	const markedReadyForMouseLeave = React.useRef(false);
	const skipFocus = React.useRef(false);
	const expanded = hovered || focused;
	const onChange = React.useRef(onExpandedChange);
	onChange.current = onExpandedChange;
	const lastExpanded = React.useRef(false);
	const setHover = React.useCallback((next) => {
		hoveredRef.current = next;
		setHovered(next);
		store.setHovering(next, scope);
	}, [store, scope]);
	const setFocus = React.useCallback((next) => {
		focusedRef.current = next;
		setFocusedState(next);
		store.setFocused(next, scope);
	}, [store, scope]);
	React.useEffect(() => {
		if (lastExpanded.current === expanded) return;
		lastExpanded.current = expanded;
		onChange.current?.(expanded);
	}, [expanded]);
	React.useEffect(() => () => {
		store.setHovering(false, scope);
		store.setFocused(false, scope);
	}, [store, scope]);
	React.useEffect(() => {
		if (!element || isEmpty) return void 0;
		const win = element.ownerDocument.defaultView;
		if (!win) return void 0;
		let timer;
		const onBlur = (event) => {
			if (event.target !== event.currentTarget) return;
			store.setWindowFocused(false);
		};
		const onFocus = (event) => {
			if (event.relatedTarget) return;
			clearTimeout(timer);
			timer = setTimeout(() => store.setWindowFocused(true), 0);
		};
		win.addEventListener("blur", onBlur, true);
		win.addEventListener("focus", onFocus, true);
		return () => {
			clearTimeout(timer);
			win.removeEventListener("blur", onBlur, true);
			win.removeEventListener("focus", onFocus, true);
		};
	}, [
		element,
		isEmpty,
		store
	]);
	React.useEffect(() => {
		if (!element || isEmpty) return void 0;
		const doc = element.ownerDocument;
		const onPointerDown = (event) => {
			if (event.pointerType !== "touch") return;
			const target = event.composedPath()[0];
			if (target instanceof Node && composedContains(element, target)) return;
			store.resume("touch");
			setHover(false);
			setFocus(false);
		};
		doc.addEventListener("pointerdown", onPointerDown, true);
		return () => doc.removeEventListener("pointerdown", onPointerDown, true);
	}, [
		element,
		isEmpty,
		store,
		setHover,
		setFocus
	]);
	const flushMouseLeave = useStableCallback(() => {
		if (!store.getState().windowFocused || hasEndingToasts || touchActive.current || !markedReadyForMouseLeave.current) return;
		store.resume("touch");
		setHover(false);
		markedReadyForMouseLeave.current = false;
	});
	React.useEffect(() => flushMouseLeave(), [hasEndingToasts, flushMouseLeave]);
	const onMouseEnter = () => {
		hoveredRef.current = true;
		setHovered(true);
		store.setHovering(true, scope);
		markedReadyForMouseLeave.current = false;
	};
	const onFocus = () => {
		if (skipFocus.current) {
			skipFocus.current = false;
			return;
		}
		if (focusedRef.current) return;
		if (matchesFocusVisible(deepActiveElement(element?.ownerDocument ?? document))) setFocus(true);
	};
	return {
		expanded,
		focused,
		ignoreNextFocus: () => {
			skipFocus.current = true;
		},
		props: {
			onMouseEnter,
			onMouseMove: onMouseEnter,
			onMouseLeave: () => {
				if (hasEndingToasts || touchActive.current) markedReadyForMouseLeave.current = true;
				else {
					store.resume("touch");
					setHover(false);
				}
			},
			onFocus,
			onBlur: (event) => {
				if (!focusedRef.current || event.relatedTarget instanceof Node && composedContains(event.currentTarget, event.relatedTarget)) return;
				setFocus(false);
			},
			onClick: onFocus,
			onPointerDown: (event) => {
				if (event.pointerType === "touch") touchActive.current = true;
			},
			onPointerUp: (event) => {
				if (event.pointerType !== "touch") return;
				touchActive.current = false;
				flushMouseLeave();
			},
			onPointerCancel: (event) => {
				if (event.pointerType !== "touch") return;
				touchActive.current = false;
				flushMouseLeave();
			}
		}
	};
}
//#endregion
export { useToastViewportInteractions };
