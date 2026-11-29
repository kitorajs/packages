"use client";
import { autoUpdate } from "../dom/auto-update.js";
import { anchoredStyle, measureAnchored, writeAnchoredVariables } from "../dom/anchored-position.js";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
//#region src/react/use-anchored.ts
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** Whether two measurements would render the same: skips a state update (and re-render) when an update changed nothing. */
function sameResult(a, b) {
	return a !== null && a.x === b.x && a.y === b.y && a.placement === b.placement && a.dataSide === b.dataSide && a.anchorHidden === b.anchorHidden && a.strategy === b.strategy && a.devicePixelRatio === b.devicePixelRatio && a.origin.sideX === b.origin.sideX && a.origin.sideY === b.origin.sideY && a.origin.x === b.origin.x && a.origin.y === b.origin.y && a.arrow?.x === b.arrow?.x && a.arrow?.y === b.arrow?.y && a.arrowCentered === b.arrowCentered;
}
/** Places a popup against its anchor and keeps it there, writing Base UI's positioner contract (`data-side`, `data-align`, the `--available-*` and `--anchor-*` variables). */
function useAnchored(options = {}) {
	const { enabled = true, anchor: anchorOption = null, autoUpdate: autoUpdateOption, lazyFlip = false } = options;
	const [anchorElement, setAnchor] = useState(null);
	const [floating, setFloating] = useState(null);
	const [arrowElement, setArrow] = useState(null);
	const [result, setResult] = useState(null);
	const [lockedSide, setLockedSide] = useState(null);
	if (!enabled && lockedSide !== null) setLockedSide(null);
	const optionsRef = useRef(options);
	optionsRef.current = options;
	const arrowRef = useRef(arrowElement);
	arrowRef.current = arrowElement;
	const lockedSideRef = useRef(lockedSide);
	lockedSideRef.current = lockedSide;
	const anchor = (typeof anchorOption === "function" ? anchorOption() : anchorOption) ?? anchorElement;
	const lockScope = useRef({
		anchor: null,
		side: options.side,
		lazyFlip
	});
	const scopeAnchor = anchor !== null && "nodeType" in anchor ? anchor : null;
	if (lockScope.current.anchor !== scopeAnchor || lockScope.current.side !== options.side || lockScope.current.lazyFlip !== lazyFlip) {
		lockScope.current = {
			anchor: scopeAnchor,
			side: options.side,
			lazyFlip
		};
		if (lockedSide !== null) {
			setLockedSide(null);
			setResult(null);
		}
	}
	const update = useCallback(() => {
		if (!anchor || !floating) return;
		const { enabled: _enabled, anchor: _anchor, autoUpdate: _autoUpdate, arrow: _arrow, lazyFlip: _lazyFlip, ...rest } = optionsRef.current;
		const next = measureAnchored(anchor, floating, {
			...rest,
			arrow: arrowRef.current,
			...lockedSideRef.current ? { lockedSide: lockedSideRef.current } : null
		});
		writeAnchoredVariables(floating, next);
		setResult((previous) => sameResult(previous, next) ? previous : next);
	}, [anchor, floating]);
	const optionsSignatureRef = useRef(null);
	const measuredArrow = useRef(void 0);
	const measuredWith = useRef(null);
	useIsoLayoutEffect(() => {
		if (!enabled || !anchor || !floating) return void 0;
		measuredWith.current = optionsSignatureRef.current;
		measuredArrow.current = arrowRef.current;
		if (autoUpdateOption === false) {
			update();
			return;
		}
		return autoUpdate(anchor, floating, update, autoUpdateOption);
	}, [
		enabled,
		anchor,
		floating,
		update,
		autoUpdateOption
	]);
	const boundary = options.boundary;
	const boundaryDependency = boundary !== void 0 && typeof boundary === "object" && !Array.isArray(boundary) && !("nodeType" in boundary) ? JSON.stringify(boundary) : boundary;
	const key = JSON.stringify([
		options.side,
		options.align,
		typeof options.sideOffset === "function" ? "fn" : options.sideOffset,
		typeof options.alignOffset === "function" ? "fn" : options.alignOffset,
		options.collisionPadding,
		options.collisionAvoidance,
		options.fallbackPlacements,
		options.sticky,
		options.shiftCrossAxis,
		options.arrowPadding,
		options.strategy,
		options.rtl,
		options.adaptiveOrigin,
		lockedSide
	]);
	const optionsSignature = `${key}|${String(boundaryDependency)}`;
	optionsSignatureRef.current = optionsSignature;
	useIsoLayoutEffect(() => {
		if (!enabled) {
			measuredWith.current = null;
			return;
		}
		if (measuredWith.current === optionsSignature && arrowElement === measuredArrow.current) return;
		measuredWith.current = optionsSignature;
		measuredArrow.current = arrowElement;
		update();
	}, [
		enabled,
		update,
		key,
		boundaryDependency,
		arrowElement,
		optionsSignature
	]);
	useEffect(() => {
		if (!enabled) setResult(null);
	}, [enabled]);
	const isPositioned = enabled && result !== null;
	const settledSide = result?.side;
	useIsoLayoutEffect(() => {
		if (lazyFlip && enabled && settledSide !== void 0) setLockedSide(settledSide);
	}, [
		lazyFlip,
		enabled,
		settledSide
	]);
	const side = result?.dataSide ?? options.side ?? "bottom";
	const align = result?.align ?? options.align ?? "center";
	return {
		setAnchor,
		setFloating,
		setArrow,
		positionerProps: useMemo(() => {
			const style = result ? anchoredStyle(result, options.adaptiveOrigin === true) : {
				position: "fixed",
				left: 0,
				top: 0,
				opacity: 0
			};
			return result?.anchorHidden ? {
				style,
				"data-side": side,
				"data-align": align,
				"data-anchor-hidden": ""
			} : {
				style,
				"data-side": side,
				"data-align": align
			};
		}, [
			result,
			side,
			align,
			options.adaptiveOrigin
		]),
		arrowStyle: useMemo(() => result?.arrow ? {
			position: "absolute",
			top: result.arrow.y,
			left: result.arrow.x
		} : {}, [result]),
		arrowUncentered: result ? !result.arrowCentered : false,
		side,
		align,
		anchorHidden: result?.anchorHidden ?? false,
		isPositioned,
		update,
		result
	};
}
//#endregion
export { useAnchored };
