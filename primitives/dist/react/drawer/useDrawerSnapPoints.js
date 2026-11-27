"use client";
import { resolveActiveSnapPoint, resolveSnapPoints } from "../../core/swipe.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useStableCallback } from "../useStableCallback.js";
import { useDialogRootContext } from "../dialog/context.js";
import { useDrawerRootContext } from "./context.js";
import * as React from "react";
//#region src/react/drawer/useDrawerSnapPoints.ts
function useDrawerSnapPoints(part) {
	const { viewportEl } = useDialogRootContext(part);
	const { snapPoints, activeSnapPoint, setActiveSnapPoint, popupHeight } = useDrawerRootContext(part);
	const [viewportHeight, setViewportHeight] = React.useState(0);
	const [rootFontSize, setRootFontSize] = React.useState(16);
	const measure = useStableCallback(() => {
		const html = (viewportEl?.ownerDocument ?? document).documentElement;
		setViewportHeight(viewportEl ? viewportEl.offsetHeight : html.clientHeight);
		const fontSize = Number.parseFloat(getComputedStyle(html).fontSize);
		if (Number.isFinite(fontSize)) setRootFontSize(fontSize);
	});
	useIsoLayoutEffect(() => {
		measure();
		if (!viewportEl || typeof ResizeObserver !== "function") return void 0;
		const observer = new ResizeObserver(measure);
		observer.observe(viewportEl);
		return () => observer.disconnect();
	}, [measure, viewportEl]);
	const sizes = React.useMemo(() => ({
		viewportHeight,
		popupHeight,
		rootFontSize
	}), [
		viewportHeight,
		popupHeight,
		rootFontSize
	]);
	const resolvedSnapPoints = React.useMemo(() => resolveSnapPoints(snapPoints, sizes), [snapPoints, sizes]);
	return {
		snapPoints,
		activeSnapPoint,
		setActiveSnapPoint,
		popupHeight,
		viewportHeight,
		resolvedSnapPoints,
		activeSnapPointOffset: React.useMemo(() => resolveActiveSnapPoint(activeSnapPoint, resolvedSnapPoints, sizes), [
			activeSnapPoint,
			resolvedSnapPoints,
			sizes
		])?.offset ?? null
	};
}
//#endregion
export { useDrawerSnapPoints };
