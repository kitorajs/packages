import { alignAxis, alignOf, alignmentEdges, clamp, coordsForPlacement, expandedPlacements, lengthOf, logicalSide, oppositeAxis, oppositeAxisPlacements, oppositePlacement, overflowOf, physicalSide, placementOf, sideAxis, sideOf, toPadding } from "./placement-geometry.js";
//#region src/core/position.ts
/** `adaptiveOrigin` off: the coordinates as they are, from the top-left corner. */
function defaultOrigin(x, y) {
	return {
		sideX: "left",
		sideY: "top",
		x,
		y
	};
}
/**
* Base UI's `adaptiveOrigin` middleware: for a popup on the `left` side the horizontal coordinate becomes the distance from the offset
* parent's right edge, for a popup on the `top` side the vertical one the distance from its bottom edge. A popup that changes size
* (a viewport morphing between two triggers' content) then keeps its edge that faces the anchor in place and grows away from it.
*/
function adaptiveOriginOf(x, y, placement, floating, offsetParent) {
	const side = sideOf(placement);
	return {
		sideX: side === "left" ? "right" : "left",
		sideY: side === "top" ? "bottom" : "top",
		x: side === "left" ? offsetParent.width - (x + floating.width) : x,
		y: side === "top" ? offsetParent.height - (y + floating.height) : y
	};
}
const MAX_RESETS = 50;
/** Base UI leans each side's padding toward the requested side by 1px so a popup centered in the viewport (the iOS keyboard) does not flip. */
const SIDE_BIAS = 1;
const DEFAULT_COLLISION_PADDING = 5;
const DEFAULT_ARROW_PADDING = 5;
/** The popup's rectangle for a set of coordinates. */
function boxAt(x, y, size) {
	return {
		x,
		y,
		width: size.width,
		height: size.height
	};
}
function offsetValue(value, data) {
	if (typeof value === "function") return value(data);
	return value ?? 0;
}
/** Where on the popup's border box the arrow's top-left sits so it points at the anchor (a Floating UI `arrow` with the popup as the offset parent). */
function arrowStep(options, anchor) {
	const size = options.arrow ?? {
		width: 0,
		height: 0
	};
	const padding = toPadding(options.arrowPadding ?? DEFAULT_ARROW_PADDING);
	const inset = options.floatingClientInset ?? {
		width: 0,
		height: 0
	};
	return ({ x, y, placement, floating, data }) => {
		const coords = {
			x,
			y
		};
		const axis = alignAxis(sideOf(placement));
		const length = lengthOf(axis);
		const minProp = axis === "y" ? "top" : "left";
		const maxProp = axis === "y" ? "bottom" : "right";
		const endDiff = anchor[length] + anchor[axis] - coords[axis] - floating[length];
		const startDiff = coords[axis] - anchor[axis];
		const clientSize = floating[length] - inset[length] || floating[length];
		const centerToAnchor = endDiff / 2 - startDiff / 2;
		const largestPadding = clientSize / 2 - size[length] / 2 - 1;
		const minPadding = Math.min(padding[minProp], largestPadding);
		const maxPadding = Math.min(padding[maxProp], largestPadding);
		const min = minPadding;
		const max = clientSize - size[length] - maxPadding;
		const center = clientSize / 2 - size[length] / 2 + centerToAnchor;
		const offset = clamp(min, center, max);
		const addOffset = !data.arrow && alignOf(placement) !== "center" && center !== offset && anchor[length] / 2 - (center < min ? minPadding : maxPadding) - size[length] / 2 < 0;
		const alignmentOffset = addOffset ? center < min ? center - min : center - max : 0;
		return {
			[axis]: coords[axis] + alignmentOffset,
			data: { arrow: {
				[axis]: offset,
				centerOffset: center - offset - alignmentOffset,
				...addOffset ? { alignmentOffset } : {}
			} },
			reset: addOffset ? true : void 0
		};
	};
}
/**
* Computes the popup's position. Pure: the same options always give the same result.
*
* Matches Base UI 1.4.1's `useAnchorPositioning` configured with `positionMethod: "absolute"` and the
* default `collisionAvoidance`. `lockedSide` is its `lazyFlip` (the side the last placement settled on becomes the starting
* placement) and `adaptiveOrigin` its `adaptiveOrigin` middleware; both default to off.
*/
function computeAnchoredPosition(options) {
	const { anchor } = options;
	const rtl = options.rtl ?? false;
	const requestedSide = options.side ?? "bottom";
	const requestedAlign = options.align ?? "center";
	const initialPlacement = placementOf(options.lockedSide ?? physicalSide(requestedSide, rtl), requestedAlign);
	const avoidance = options.collisionAvoidance ?? {};
	const sideMode = avoidance.side ?? "flip";
	const alignMode = avoidance.align ?? "flip";
	const fallbackAxisSide = avoidance.fallbackAxisSide ?? "end";
	const sticky = options.sticky ?? false;
	const shiftCrossAxis = options.shiftCrossAxis ?? false;
	const dpr = options.devicePixelRatio ?? 1;
	const basePadding = toPadding(options.collisionPadding ?? DEFAULT_COLLISION_PADDING);
	const padding = {
		top: basePadding.top + (requestedSide === "bottom" ? SIDE_BIAS : 0),
		right: basePadding.right + (requestedSide === "left" ? SIDE_BIAS : 0),
		bottom: basePadding.bottom + (requestedSide === "top" ? SIDE_BIAS : 0),
		left: basePadding.left + (requestedSide === "right" ? SIDE_BIAS : 0)
	};
	const flipPadding = {
		top: padding.top + SIDE_BIAS,
		right: padding.right + SIDE_BIAS,
		bottom: padding.bottom + SIDE_BIAS,
		left: padding.left + SIDE_BIAS
	};
	const boundary = options.boundary;
	const shiftBoundary = options.shiftBoundary ?? boundary;
	const referenceBoundary = options.referenceBoundary ?? boundary;
	const shiftDisabled = alignMode === "none" && sideMode !== "shift";
	const crossAxisShiftEnabled = !shiftDisabled && (sticky || shiftCrossAxis || sideMode === "shift");
	const arrowSize = options.arrow ?? null;
	const offsetData = (placement, floating) => ({
		side: logicalSide(requestedSide, sideOf(placement), rtl),
		align: alignOf(placement),
		anchor: {
			width: anchor.width,
			height: anchor.height
		},
		positioner: {
			width: floating.width,
			height: floating.height
		}
	});
	const offsetStep = ({ x, y, placement, floating, data }) => {
		const side = sideOf(placement);
		const align = alignOf(placement);
		const vertical = sideAxis(side) === "y";
		const mainMultiplier = side === "left" || side === "top" ? -1 : 1;
		const crossMultiplier = rtl && vertical ? -1 : 1;
		const info = offsetData(placement, floating);
		const mainAxis = offsetValue(options.sideOffset, info);
		const alignmentAxis = offsetValue(options.alignOffset, info);
		const crossAxis = align === "center" ? alignmentAxis : align === "end" ? -alignmentAxis : alignmentAxis;
		const diff = vertical ? {
			x: crossAxis * crossMultiplier,
			y: mainAxis * mainMultiplier
		} : {
			x: mainAxis * mainMultiplier,
			y: crossAxis * crossMultiplier
		};
		if (placement === data.offset?.placement && data.arrow?.alignmentOffset) return {};
		return {
			x: x + diff.x,
			y: y + diff.y,
			data: { offset: {
				...diff,
				placement
			} }
		};
	};
	const shiftStep = ({ x, y, placement, floating, data }) => {
		const overflow = overflowOf(boxAt(x, y, floating), shiftBoundary, padding);
		const crossAxis = sideAxis(sideOf(placement));
		const mainAxis = oppositeAxis(crossAxis);
		const coords = {
			x,
			y
		};
		const checkMain = alignMode !== "none";
		const checkCross = crossAxisShiftEnabled;
		let mainCoord = coords[mainAxis];
		let crossCoord = coords[crossAxis];
		if (checkMain) {
			const minSide = mainAxis === "y" ? "top" : "left";
			const maxSide = mainAxis === "y" ? "bottom" : "right";
			mainCoord = clamp(mainCoord + overflow[minSide], mainCoord, mainCoord - overflow[maxSide]);
		}
		if (checkCross) {
			const minSide = crossAxis === "y" ? "top" : "left";
			const maxSide = crossAxis === "y" ? "bottom" : "right";
			crossCoord = clamp(crossCoord + overflow[minSide], crossCoord, crossCoord - overflow[maxSide]);
		}
		const shifted = {
			[mainAxis]: mainCoord,
			[crossAxis]: crossCoord
		};
		const limited = sticky || shiftCrossAxis ? shifted : limitShift(shifted, placement, floating, data);
		return {
			x: limited.x,
			y: limited.y,
			data: { shift: {
				x: limited.x - x,
				y: limited.y - y,
				enabled: {
					[mainAxis]: checkMain,
					[crossAxis]: checkCross
				}
			} }
		};
	};
	/** Floating UI's `limitShift`: stop shifting once the popup would no longer touch the anchor (less the arrow and padding). */
	const limitShift = (coords, placement, floating, data) => {
		const side = sideOf(placement);
		const crossAxis = sideAxis(side);
		const mainAxis = oppositeAxis(crossAxis);
		let offset = 0;
		if (arrowSize) {
			const arrowAlong = crossAxis === "y" ? arrowSize.width : arrowSize.height;
			const paddingAlong = crossAxis === "y" ? padding.left + padding.right : padding.top + padding.bottom;
			offset = arrowAlong / 2 + paddingAlong / 2;
		}
		const out = { ...coords };
		const mainLength = lengthOf(mainAxis);
		const mainMin = anchor[mainAxis] - floating[mainLength] + offset;
		const mainMax = anchor[mainAxis] + anchor[mainLength] - offset;
		if (out[mainAxis] < mainMin) out[mainAxis] = mainMin;
		else if (out[mainAxis] > mainMax) out[mainAxis] = mainMax;
		const crossLength = lengthOf(oppositeAxis(mainAxis));
		const originSide = side === "left" || side === "top";
		const placed = data.offset ?? {
			x: 0,
			y: 0
		};
		const crossMin = anchor[crossAxis] - floating[crossLength] + (originSide ? placed[crossAxis] : 0);
		const crossMax = anchor[crossAxis] + anchor[crossLength] + (originSide ? 0 : placed[crossAxis]);
		if (out[crossAxis] < crossMin) out[crossAxis] = crossMin;
		else if (out[crossAxis] > crossMax) out[crossAxis] = crossMax;
		return out;
	};
	const flipStep = ({ placement, floating, data, x, y }) => {
		if (data.arrow?.alignmentOffset) return {};
		const checkMain = !shiftCrossAxis && sideMode === "flip";
		const checkCross = alignMode === "flip";
		const side = sideOf(placement);
		const initialAxis = sideAxis(sideOf(initialPlacement));
		const isBase = sideOf(initialPlacement) === initialPlacement;
		const fallbacks = options.fallbackPlacements ? [...options.fallbackPlacements] : isBase ? [oppositePlacement(initialPlacement)] : expandedPlacements(initialPlacement);
		const hasAxisFallback = fallbackAxisSide !== "none";
		if (!options.fallbackPlacements && hasAxisFallback) fallbacks.push(...oppositeAxisPlacements(initialPlacement, true, fallbackAxisSide, rtl));
		const candidates = [initialPlacement, ...fallbacks];
		const overflow = overflowOf(boxAt(x, y, floating), boundary, flipPadding);
		const overflows = [];
		if (checkMain) overflows.push(overflow[side]);
		if (checkCross) {
			const edges = alignmentEdges(placement, anchor, floating, rtl);
			overflows.push(overflow[edges[0]], overflow[edges[1]]);
		}
		const history = [...data.flip?.overflows ?? [], {
			placement,
			overflows
		}];
		if (overflows.every((value) => value <= 0)) return {};
		const nextIndex = (data.flip?.index ?? 0) + 1;
		const next = candidates[nextIndex];
		if (next) {
			if (!(checkCross ? initialAxis !== sideAxis(sideOf(next)) : false) || history.every((entry) => sideAxis(sideOf(entry.placement)) === initialAxis ? (entry.overflows[0] ?? 0) > 0 : true)) return {
				data: { flip: {
					index: nextIndex,
					overflows: history
				} },
				reset: { placement: next }
			};
		}
		let resetPlacement = history.filter((entry) => (entry.overflows[0] ?? 0) <= 0).toSorted((a, b) => (a.overflows[1] ?? 0) - (b.overflows[1] ?? 0))[0]?.placement;
		if (!resetPlacement) {
			const best = history.filter((entry) => hasAxisFallback ? sideAxis(sideOf(entry.placement)) === initialAxis || sideAxis(sideOf(entry.placement)) === "y" : true).map((entry) => [entry.placement, entry.overflows.filter((value) => value > 0).reduce((sum, value) => sum + value, 0)]).toSorted((a, b) => a[1] - b[1])[0];
			if (best) resetPlacement = best[0];
		}
		if (resetPlacement && placement !== resetPlacement) return { reset: { placement: resetPlacement } };
		return {};
	};
	const sizeStep = ({ x, y, placement, floating, data }) => {
		const overflow = overflowOf(boxAt(x, y, floating), boundary, padding);
		const side = sideOf(placement);
		const align = alignOf(placement);
		const isY = sideAxis(side) === "y";
		const { width, height } = floating;
		let heightSide;
		let widthSide;
		if (side === "top" || side === "bottom") {
			heightSide = side;
			widthSide = align === (rtl ? "start" : "end") ? "left" : "right";
		} else {
			widthSide = side;
			heightSide = align === "end" ? "top" : "bottom";
		}
		const maxClippingHeight = height - overflow.top - overflow.bottom;
		const maxClippingWidth = width - overflow.left - overflow.right;
		let availableHeight = Math.min(height - overflow[heightSide], maxClippingHeight);
		let availableWidth = Math.min(width - overflow[widthSide], maxClippingWidth);
		if (data.shift?.enabled.x) availableWidth = maxClippingWidth;
		if (data.shift?.enabled.y) availableHeight = maxClippingHeight;
		if (!data.shift && align === "center") {
			const xMin = Math.max(overflow.left, 0);
			const xMax = Math.max(overflow.right, 0);
			const yMin = Math.max(overflow.top, 0);
			const yMax = Math.max(overflow.bottom, 0);
			if (isY) availableWidth = width - 2 * (xMin !== 0 || xMax !== 0 ? xMin + xMax : Math.max(overflow.left, overflow.right));
			else availableHeight = height - 2 * (yMin !== 0 || yMax !== 0 ? yMin + yMax : Math.max(overflow.top, overflow.bottom));
		}
		const next = options.measureFloating?.({
			width: availableWidth,
			height: availableHeight
		});
		const stepData = { size: {
			availableWidth,
			availableHeight
		} };
		if (next && (next.width !== width || next.height !== height)) return {
			data: stepData,
			reset: { rects: next }
		};
		return { data: stepData };
	};
	const shiftFirst = sideMode === "shift" || alignMode === "shift" || requestedAlign === "center";
	const steps = [offsetStep];
	const shift = shiftDisabled ? null : shiftStep;
	const flip = sideMode === "none" ? null : flipStep;
	for (const step of shiftFirst ? [shift, flip] : [flip, shift]) if (step) steps.push(step);
	steps.push(sizeStep, arrowStep(options, anchor));
	let floating = options.floating;
	let placement = initialPlacement;
	let { x, y } = coordsForPlacement(anchor, floating, placement, rtl);
	const data = {};
	let resets = 0;
	let passes = 1;
	for (let i = 0; i < steps.length; i++) {
		const step = steps[i];
		if (!step) continue;
		const result = step({
			x,
			y,
			placement,
			initialPlacement,
			floating,
			data
		});
		x = result.x ?? x;
		y = result.y ?? y;
		if (result.data) for (const key of Object.keys(result.data)) Object.assign(data[key] ??= {}, result.data[key]);
		if (result.reset && resets < MAX_RESETS) {
			resets += 1;
			passes += 1;
			if (typeof result.reset === "object") {
				if (result.reset.placement) placement = result.reset.placement;
				if (result.reset.rects) floating = result.reset.rects;
				({x, y} = coordsForPlacement(anchor, floating, placement, rtl));
			}
			i = -1;
		}
	}
	const side = sideOf(placement);
	const align = alignOf(placement);
	const arrowData = data.arrow;
	const arrowAxis = alignAxis(side);
	const transformX = (arrowData?.x ?? 0) + (arrowSize?.width ?? 0) / 2;
	const transformY = (arrowData?.y ?? 0) + (arrowSize?.height ?? 0) / 2;
	const sideOffsetNow = offsetValue(options.sideOffset, offsetData(placement, floating));
	const overlapsAnchor = Math.abs(data.shift?.y ?? 0) > sideOffsetNow;
	const adjacent = {
		top: `${transformX}px calc(100% + ${sideOffsetNow}px)`,
		bottom: `${transformX}px ${-sideOffsetNow}px`,
		left: `calc(100% + ${sideOffsetNow}px) ${transformY}px`,
		right: `${-sideOffsetNow}px ${transformY}px`
	};
	const overlapping = `${transformX}px ${anchor.y + anchor.height / 2 - y}px`;
	const transformOrigin = crossAxisShiftEnabled && sideAxis(side) === "y" && overlapsAnchor ? overlapping : adjacent[side];
	const noBox = options.anchorHasNoBox ?? (anchor.width === 0 && anchor.height === 0 && anchor.x === 0 && anchor.y === 0);
	const anchorOverflow = overflowOf(anchor, referenceBoundary, toPadding(0));
	const referenceHidden = [
		anchorOverflow.top - anchor.height,
		anchorOverflow.right - anchor.width,
		anchorOverflow.bottom - anchor.height,
		anchorOverflow.left - anchor.width
	].some((value) => value >= 0);
	const floatingOverflow = overflowOf(boxAt(x, y, floating), referenceBoundary, toPadding(0));
	const escaped = [
		floatingOverflow.top - floating.height,
		floatingOverflow.right - floating.width,
		floatingOverflow.bottom - floating.height,
		floatingOverflow.left - floating.width
	].some((value) => value >= 0);
	const snap = (start, length) => (Math.round((start + length) * dpr) - Math.round(start * dpr)) / dpr;
	return {
		x,
		y,
		placement,
		side,
		dataSide: logicalSide(requestedSide, side, rtl),
		align,
		floating,
		availableWidth: data.size?.availableWidth ?? 0,
		availableHeight: data.size?.availableHeight ?? 0,
		anchorWidth: snap(anchor.x, anchor.width),
		anchorHeight: snap(anchor.y, anchor.height),
		transformOrigin,
		arrow: arrowSize ? {
			x: arrowAxis === "x" ? arrowData?.x : void 0,
			y: arrowAxis === "y" ? arrowData?.y : void 0,
			centerOffset: arrowData?.centerOffset ?? 0
		} : null,
		arrowCentered: (arrowData?.centerOffset ?? 0) === 0,
		anchorHidden: noBox || referenceHidden,
		escaped,
		shifted: {
			x: data.shift?.x ?? 0,
			y: data.shift?.y ?? 0
		},
		passes,
		origin: options.adaptiveOrigin ? adaptiveOriginOf(x, y, placement, floating, options.adaptiveOrigin) : defaultOrigin(x, y)
	};
}
//#endregion
export { adaptiveOriginOf, computeAnchoredPosition, defaultOrigin };
