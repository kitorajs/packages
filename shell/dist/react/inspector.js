"use client";
import { clampInspectorWidth } from "../core/layout.js";
import { useControllableState } from "./controllable.js";
import { useEffect, useRef } from "react";
//#region src/react/inspector.ts
/** The inspector's open state and width, each controlled or uncontrolled; a `store` restores them after mount and saves every change. */
function useInspectorState({ open, defaultOpen = false, onOpenChange, width, defaultWidth = 320, onWidthChange, store } = {}) {
	const [isOpen, setOpenRaw] = useControllableState({
		value: open,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	const [px, setPxRaw] = useControllableState({
		value: width === void 0 ? void 0 : clampInspectorWidth(width),
		defaultValue: clampInspectorWidth(defaultWidth),
		onChange: onWidthChange
	});
	const latest = useRef({
		open: isOpen,
		width: px
	});
	latest.current = {
		open: isOpen,
		width: px
	};
	const loaded = useRef(false);
	useEffect(() => {
		if (loaded.current || !store) return;
		loaded.current = true;
		const snapshot = store.load();
		if (snapshot?.width !== void 0 && width === void 0) setPxRaw(clampInspectorWidth(snapshot.width));
		if (snapshot?.open !== void 0 && open === void 0) setOpenRaw(snapshot.open);
	}, [
		store,
		width,
		open,
		setPxRaw,
		setOpenRaw
	]);
	const setOpen = (next) => {
		setOpenRaw(next);
		store?.save({
			...latest.current,
			open: next
		});
	};
	const setWidth = (next) => {
		const clamped = clampInspectorWidth(next);
		if (clamped === latest.current.width) return;
		setPxRaw(clamped);
		store?.save({
			...latest.current,
			width: clamped
		});
	};
	return {
		open: isOpen,
		setOpen,
		width: px,
		setWidth
	};
}
//#endregion
export { useInspectorState };
