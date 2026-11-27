//#region src/core/safe-polygon.ts
/** Pointer speed under which the pointer counts as stopped, in px per ms. */
const CURSOR_SPEED_THRESHOLD = .1;
/** How long a pointer may rest inside the polygon without landing before the popup closes. */
const SAFE_POLYGON_ARM_MS = 40;
const POLYGON_BUFFER = .5;
/** Even-odd test of a point against the quadrilateral (x1,y1)-(x2,y2)-(x3,y3)-(x4,y4). */
function isPointInQuadrilateral(px, py, x1, y1, x2, y2, x3, y3, x4, y4) {
	const crosses = (xi, yi, xj, yj) => yi >= py !== yj >= py && px <= (xj - xi) * (py - yi) / (yj - yi) + xi;
	let inside = false;
	if (crosses(x1, y1, x2, y2)) inside = !inside;
	if (crosses(x2, y2, x3, y3)) inside = !inside;
	if (crosses(x3, y3, x4, y4)) inside = !inside;
	if (crosses(x4, y4, x1, y1)) inside = !inside;
	return inside;
}
function insideRect(px, py, rect) {
	return px >= rect.x && px <= rect.x + rect.width && py >= rect.y && py <= rect.y + rect.height;
}
function insideBox(px, py, x1, y1, x2, y2) {
	return px >= Math.min(x1, x2) && px <= Math.max(x1, x2) && py >= Math.min(y1, y2) && py <= Math.max(y1, y2);
}
/**
* One decision maker per hover-out. Feed it every sample from the moment the pointer leaves the trigger; it
* remembers whether the pointer has landed on the popup and how fast it is moving.
*/
function createSafePolygon(context) {
	const { side, x, y } = context;
	let hasLanded = false;
	let lastX = null;
	let lastY = null;
	let lastTime = 0;
	function movingSlowly(nextX, nextY, now) {
		const elapsed = now - lastTime;
		if (lastX === null || lastY === null || elapsed === 0) {
			lastX = nextX;
			lastY = nextY;
			lastTime = now;
			return false;
		}
		const dx = nextX - lastX;
		const dy = nextY - lastY;
		const slow = dx * dx + dy * dy < elapsed * elapsed * CURSOR_SPEED_THRESHOLD * CURSOR_SPEED_THRESHOLD;
		lastX = nextX;
		lastY = nextY;
		lastTime = now;
		return slow;
	}
	return function judge(sample, refRect, rect) {
		const { clientX, clientY } = sample;
		const isLeave = sample.type === "leave";
		if (sample.overFloating) {
			hasLanded = true;
			if (!isLeave) return "stay";
		}
		if (sample.overReference) {
			hasLanded = false;
			if (!isLeave) {
				hasLanded = true;
				return "stay";
			}
		}
		if (isLeave && sample.leaveIntoFloating) return "stay";
		if (context.hasOpenChild()) return "stay";
		const closeIfNoOpenChild = "close";
		const leaveFromRight = x > rect.right - rect.width / 2;
		const leaveFromBottom = y > rect.bottom - rect.height / 2;
		const floatingWider = rect.width > refRect.width;
		const floatingTaller = rect.height > refRect.height;
		const left = (floatingWider ? refRect : rect).left;
		const right = (floatingWider ? refRect : rect).right;
		const top = (floatingTaller ? refRect : rect).top;
		const bottom = (floatingTaller ? refRect : rect).bottom;
		if (side === "top" && y >= refRect.bottom - 1 || side === "bottom" && y <= refRect.top + 1 || side === "left" && x >= refRect.right - 1 || side === "right" && x <= refRect.left + 1) return closeIfNoOpenChild;
		let inTrough = false;
		switch (side) {
			case "top":
				inTrough = insideBox(clientX, clientY, left, refRect.top + 1, right, rect.bottom - 1);
				break;
			case "bottom":
				inTrough = insideBox(clientX, clientY, left, rect.top + 1, right, refRect.bottom - 1);
				break;
			case "left":
				inTrough = insideBox(clientX, clientY, rect.right - 1, bottom, refRect.left + 1, top);
				break;
			case "right": inTrough = insideBox(clientX, clientY, refRect.right - 1, bottom, rect.left + 1, top);
		}
		if (inTrough) return "stay";
		if (hasLanded && !insideRect(clientX, clientY, refRect)) return closeIfNoOpenChild;
		if (!isLeave && movingSlowly(clientX, clientY, sample.time)) return closeIfNoOpenChild;
		let inside = false;
		switch (side) {
			case "top": {
				const offset = floatingWider ? POLYGON_BUFFER / 2 : POLYGON_BUFFER * 4;
				const oneX = floatingWider ? x + offset : leaveFromRight ? x + offset : x - offset;
				const twoX = floatingWider ? x - offset : leaveFromRight ? x + offset : x - offset;
				const pointY = y + POLYGON_BUFFER + 1;
				const commonLeft = leaveFromRight ? rect.bottom - POLYGON_BUFFER : floatingWider ? rect.bottom - POLYGON_BUFFER : rect.top;
				const commonRight = leaveFromRight ? floatingWider ? rect.bottom - POLYGON_BUFFER : rect.top : rect.bottom - POLYGON_BUFFER;
				inside = isPointInQuadrilateral(clientX, clientY, oneX, pointY, twoX, pointY, rect.left, commonLeft, rect.right, commonRight);
				break;
			}
			case "bottom": {
				const offset = floatingWider ? POLYGON_BUFFER / 2 : POLYGON_BUFFER * 4;
				const oneX = floatingWider ? x + offset : leaveFromRight ? x + offset : x - offset;
				const twoX = floatingWider ? x - offset : leaveFromRight ? x + offset : x - offset;
				const pointY = y - POLYGON_BUFFER;
				const commonLeft = leaveFromRight ? rect.top + POLYGON_BUFFER : floatingWider ? rect.top + POLYGON_BUFFER : rect.bottom;
				const commonRight = leaveFromRight ? floatingWider ? rect.top + POLYGON_BUFFER : rect.bottom : rect.top + POLYGON_BUFFER;
				inside = isPointInQuadrilateral(clientX, clientY, oneX, pointY, twoX, pointY, rect.left, commonLeft, rect.right, commonRight);
				break;
			}
			case "left": {
				const offset = floatingTaller ? POLYGON_BUFFER / 2 : POLYGON_BUFFER * 4;
				const oneY = floatingTaller ? y + offset : leaveFromBottom ? y + offset : y - offset;
				const twoY = floatingTaller ? y - offset : leaveFromBottom ? y + offset : y - offset;
				const pointX = x + POLYGON_BUFFER + 1;
				const commonTop = leaveFromBottom ? rect.right - POLYGON_BUFFER : floatingTaller ? rect.right - POLYGON_BUFFER : rect.left;
				const commonBottom = leaveFromBottom ? floatingTaller ? rect.right - POLYGON_BUFFER : rect.left : rect.right - POLYGON_BUFFER;
				inside = isPointInQuadrilateral(clientX, clientY, commonTop, rect.top, commonBottom, rect.bottom, pointX, oneY, pointX, twoY);
				break;
			}
			case "right": {
				const offset = floatingTaller ? POLYGON_BUFFER / 2 : POLYGON_BUFFER * 4;
				const oneY = floatingTaller ? y + offset : leaveFromBottom ? y + offset : y - offset;
				const twoY = floatingTaller ? y - offset : leaveFromBottom ? y + offset : y - offset;
				const pointX = x - POLYGON_BUFFER;
				const commonTop = leaveFromBottom ? rect.left + POLYGON_BUFFER : floatingTaller ? rect.left + POLYGON_BUFFER : rect.right;
				const commonBottom = leaveFromBottom ? floatingTaller ? rect.left + POLYGON_BUFFER : rect.right : rect.left + POLYGON_BUFFER;
				inside = isPointInQuadrilateral(clientX, clientY, pointX, oneY, pointX, twoY, commonTop, rect.top, commonBottom, rect.bottom);
				break;
			}
		}
		if (!inside) return closeIfNoOpenChild;
		return hasLanded ? "stay" : "arm";
	};
}
//#endregion
export { CURSOR_SPEED_THRESHOLD, SAFE_POLYGON_ARM_MS, createSafePolygon, isPointInQuadrilateral };
