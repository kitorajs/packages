import { clamp } from "../core/math.js";
import { allowedDirections, canSwipeFromScrollEdge, canSwipeFromScrollEdgeOnPendingMove, candidateDirection, createVelocityTracker, dampSwipeDelta, gestureVelocity, isAtSwipeStartEdge, isHorizontalDirection, lockAxis, shouldPreserveCrossAxisScroll, swipeDisplacement, swipeProgress } from "../core/swipe.js";
import { maxScrollOffset } from "../core/scroll-area.js";
import { composedContains } from "./tabbable.js";
import { readScrollMetrics } from "./scroll-metrics.js";
//#region src/dom/swipe.ts
/** The marker that makes a pointer-down inside never start a swipe (a resize grip, a range input's wrapper). Base UI's name, kept. */
const SWIPE_IGNORE_ATTRIBUTE = "data-base-ui-swipe-ignore";
/** Marks the drawer's scrolling content: a MOUSE press that starts in it never swipes (it selects text, drags a scrollbar). Touch handles scroll containers on its own. */
const DRAWER_CONTENT_ATTRIBUTE = "data-drawer-content";
const DEFAULT_SWIPE_THRESHOLD = 40;
const DEFAULT_IGNORE_SELECTOR = "button,a,input,select,textarea,label,[role=\"button\"]";
const REST = {
	swiping: false,
	direction: void 0,
	dismissed: false,
	offset: {
		x: 0,
		y: 0
	},
	initial: {
		x: 0,
		y: 0,
		scale: 1
	}
};
function validTimeStamp(timeStamp) {
	return Number.isFinite(timeStamp) && timeStamp > 0 ? timeStamp : null;
}
/** The element's current translate and scale, read from its computed transform. */
function elementTransform(element) {
	const win = element.ownerDocument.defaultView;
	const transform = win ? win.getComputedStyle(element).transform : "none";
	if (transform && transform !== "none") {
		const matrix = /matrix(?:3d)?\(([^)]+)\)/.exec(transform);
		if (matrix) {
			const values = matrix[1].split(", ").map(Number.parseFloat);
			if (values.length === 6) {
				const [a = 1, b = 0, , , tx = 0, ty = 0] = values;
				return {
					x: tx,
					y: ty,
					scale: Math.sqrt(a * a + b * b)
				};
			}
		}
	}
	return {
		x: 0,
		y: 0,
		scale: 1
	};
}
function changePointerCapture(element, pointerId, method) {
	const fn = element[method];
	if (typeof fn !== "function") return;
	try {
		fn.call(element, pointerId);
	} catch (error) {
		if (error && typeof error === "object" && "name" in error && error.name === "NotFoundError") return;
		throw error;
	}
}
function isOverflowScrollable(element, axis) {
	const win = element.ownerDocument.defaultView;
	if (!win) return false;
	const style = win.getComputedStyle(element);
	if (axis === "vertical") return (style.overflowY === "auto" || style.overflowY === "scroll") && element.scrollHeight > element.clientHeight;
	return (style.overflowX === "auto" || style.overflowX === "scroll") && element.scrollWidth > element.clientWidth;
}
function hasScrollableAncestor(target, root, axes) {
	for (let node = target; node && node !== root; node = node.parentElement) if (axes.some((axis) => isOverflowScrollable(node, axis))) return true;
	return false;
}
/** The nearest scrollable element from `target` up to `root` on `axis`, or `root` itself when it scrolls, else null. */
function findScrollableTouchTarget(target, root, axis) {
	for (let node = target; node && node !== root; node = node.parentElement) if (isOverflowScrollable(node, axis)) return node;
	return isOverflowScrollable(root, axis) ? root : null;
}
function scrollMetrics(element, axis) {
	const metrics = readScrollMetrics(element);
	return axis === "vertical" ? {
		offset: metrics.top,
		max: maxScrollOffset(metrics.scrollHeight, metrics.height)
	} : {
		offset: metrics.left,
		max: maxScrollOffset(metrics.scrollWidth, metrics.width)
	};
}
/** The topmost element at a viewport point, or null (an engine with no layout has none). */
function elementAtPoint(doc, x, y) {
	return typeof doc.elementFromPoint === "function" ? doc.elementFromPoint(x, y) : null;
}
function targetOf(event) {
	const first = event.composedPath()[0] ?? event.target;
	return first != null && first.nodeType === 1 ? first : null;
}
/** Creates one gesture. See the file header. */
function createSwipeGesture(options) {
	const ignoreInteractiveWhenTouch = options.ignoreInteractiveWhenTouch ?? true;
	const tracker = createVelocityTracker();
	let swiping = false;
	let direction;
	let dismissed = false;
	let offset = {
		x: 0,
		y: 0
	};
	let initial = {
		x: 0,
		y: 0,
		scale: 1
	};
	let realSwipe = false;
	let locked = null;
	let dragStart = {
		x: 0,
		y: 0
	};
	let dragOffset = {
		x: 0,
		y: 0
	};
	let lastMove = null;
	let intended;
	let maxDisplacement = 0;
	let cancelled = false;
	let cancelBaseline = {
		x: 0,
		y: 0
	};
	let firstMove = false;
	let pending = false;
	let pendingStart = null;
	let fromScrollable = false;
	let sawPrimary = false;
	let size = {
		width: 0,
		height: 0
	};
	let progress = 0;
	let threshold = DEFAULT_SWIPE_THRESHOLD;
	let startTime = null;
	let lastDetails = null;
	let snapshotCache = REST;
	function emit() {
		snapshotCache = {
			swiping,
			direction,
			dismissed,
			offset,
			initial
		};
		options.onChange?.(snapshotCache);
	}
	function setSwiping(next) {
		if (swiping === next) return;
		swiping = next;
		options.onSwipingChange?.(next);
	}
	function updateProgress(next, details) {
		const value = Number.isFinite(next) ? clamp(next, 0, 1) : 0;
		const progressChanged = value !== progress;
		let detailsChanged = false;
		if (details) detailsChanged = !lastDetails || lastDetails.deltaX !== details.deltaX || lastDetails.deltaY !== details.deltaY || lastDetails.direction !== details.direction;
		if (!progressChanged && !detailsChanged) return;
		progress = value;
		if (details) lastDetails = details;
		else if (progressChanged) lastDetails = null;
		options.onProgress?.(value, details);
	}
	function resolveThreshold(dir) {
		if (!dir) return;
		const element = options.element();
		if (!options.swipeThreshold) {
			threshold = DEFAULT_SWIPE_THRESHOLD;
			return;
		}
		if (!element) return;
		threshold = Math.max(0, options.swipeThreshold(element, dir));
	}
	function reset() {
		direction = void 0;
		setSwiping(false);
		realSwipe = false;
		dismissed = false;
		offset = {
			x: 0,
			y: 0
		};
		initial = {
			x: 0,
			y: 0,
			scale: 1
		};
		locked = null;
		updateProgress(0);
		threshold = DEFAULT_SWIPE_THRESHOLD;
		dragStart = {
			x: 0,
			y: 0
		};
		dragOffset = {
			x: 0,
			y: 0
		};
		intended = void 0;
		maxDisplacement = 0;
		cancelled = false;
		cancelBaseline = {
			x: 0,
			y: 0
		};
		firstMove = false;
		lastMove = null;
		pending = false;
		pendingStart = null;
		fromScrollable = false;
		sawPrimary = false;
		size = {
			width: 0,
			height: 0
		};
		startTime = null;
		tracker.reset();
		lastDetails = null;
		emit();
	}
	function clearPending() {
		pending = false;
		pendingStart = null;
	}
	function resetPending() {
		clearPending();
		fromScrollable = false;
		lastMove = null;
	}
	function axesOf(dirs) {
		const axes = [];
		if (dirs.some((d) => d === "up" || d === "down")) axes.push("vertical");
		if (dirs.some((d) => d === "left" || d === "right")) axes.push("horizontal");
		return axes;
	}
	/** The scroll container under a touch, on the gesture's axis (or either when it has both). */
	function gestureScrollTarget(target, root, dirs) {
		const horizontal = dirs.some((d) => d === "left" || d === "right");
		const vertical = dirs.some((d) => d === "up" || d === "down");
		if (horizontal && !vertical) return findScrollableTouchTarget(target, root, "horizontal");
		if (vertical && !horizontal) return findScrollableTouchTarget(target, root, "vertical");
		return findScrollableTouchTarget(target, root, "vertical") ?? findScrollableTouchTarget(target, root, "horizontal");
	}
	function targetAtPoint(position, input) {
		const doc = options.element()?.ownerDocument ?? document;
		const fallback = targetOf(input.nativeEvent) ?? (input.target instanceof Element ? input.target : null);
		return elementAtPoint(doc, position.x, position.y) ?? fallback;
	}
	function startAt(input, position, startOptions) {
		fromScrollable = false;
		const dirs = options.directions();
		const element = options.element();
		const doc = element?.ownerDocument ?? document;
		const target = targetAtPoint(position, input);
		const scrollable = input.touchLike && doc.body ? gestureScrollTarget(target, doc.body, dirs) : null;
		const ignoreScrollableTarget = startOptions?.ignoreScrollableTarget ?? false;
		if (scrollable && !ignoreScrollableTarget) return false;
		fromScrollable = Boolean(scrollable && ignoreScrollableTarget);
		if ((target ? target.closest(DEFAULT_IGNORE_SELECTOR) : null) && (!input.touchLike || ignoreInteractiveWhenTouch)) return false;
		const axes = axesOf(dirs);
		if (options.ignoreScrollableAncestors && element && target && axes.length > 0) {
			if (!(startOptions?.ignoreScrollableAncestors ?? false) && hasScrollableAncestor(target, element, axes)) return false;
		}
		cancelled = false;
		intended = void 0;
		maxDisplacement = 0;
		dragStart = position;
		startTime = validTimeStamp(input.timeStamp);
		cancelBaseline = position;
		lastMove = position;
		if (element) {
			size = {
				width: element.offsetWidth,
				height: element.offsetHeight
			};
			resolveThreshold(dirs.length === 1 ? dirs[0] : void 0);
			const transform = elementTransform(element);
			initial = transform;
			dragOffset = {
				x: transform.x,
				y: transform.y
			};
			offset = {
				x: transform.x,
				y: transform.y
			};
			tracker.record(transform.x, transform.y, startTime);
			if (!input.fromTouchEvent) changePointerCapture(element, input.pointerId, "setPointerCapture");
		}
		options.onSwipeStart?.(input.nativeEvent);
		setSwiping(true);
		realSwipe = false;
		locked = null;
		firstMove = true;
		updateProgress(0);
		emit();
		return true;
	}
	function cancelInteraction(input) {
		resetPending();
		if (!swiping) return;
		setSwiping(false);
		realSwipe = false;
		locked = null;
		dragOffset = {
			x: initial.x,
			y: initial.y
		};
		offset = {
			x: initial.x,
			y: initial.y
		};
		direction = void 0;
		sawPrimary = false;
		const element = options.element();
		if (element) changePointerCapture(element, input.pointerId, "releasePointerCapture");
		updateProgress(0, {
			deltaX: 0,
			deltaY: 0,
			direction: void 0
		});
		emit();
		options.onCancel?.(input.nativeEvent);
	}
	function start(input) {
		if (!options.enabled()) return;
		if (input.defaultPrevented || input.nativeEvent.defaultPrevented) return;
		if (!input.fromTouchEvent && input.button !== 0) return;
		const position = {
			x: input.x,
			y: input.y
		};
		pending = true;
		pendingStart = position;
		fromScrollable = false;
		sawPrimary = false;
		const dirs = options.directions();
		if (!(options.canStart ? options.canStart(position, {
			nativeEvent: input.nativeEvent,
			direction: dirs.length === 1 ? dirs[0] : void 0
		}) : true)) return;
		if (startAt(input, position)) clearPending();
	}
	function moveCore(input, position, movement) {
		if (!options.enabled() || !swiping) return;
		const dirs = options.directions();
		const allowed = allowedDirections(dirs);
		const hasHorizontal = allowed.left || allowed.right;
		const hasVertical = allowed.up || allowed.down;
		const target = targetOf(input.nativeEvent);
		if (input.touchLike && !fromScrollable) {
			if (gestureScrollTarget(target, input.currentTarget, dirs)) return;
		}
		if (!input.fromTouchEvent) input.preventDefault();
		if (firstMove) {
			dragStart = position;
			const moveTime = validTimeStamp(input.timeStamp);
			if (moveTime !== null) startTime = moveTime;
			firstMove = false;
		}
		const { x: clientX, y: clientY } = position;
		if (movement.y < 0 && clientY > cancelBaseline.y || movement.y > 0 && clientY < cancelBaseline.y) cancelBaseline = {
			x: cancelBaseline.x,
			y: clientY
		};
		if (movement.x < 0 && clientX > cancelBaseline.x || movement.x > 0 && clientX < cancelBaseline.x) cancelBaseline = {
			x: clientX,
			y: cancelBaseline.y
		};
		const deltaX = clientX - dragStart.x;
		const deltaY = clientY - dragStart.y;
		const cancelDeltaX = clientX - cancelBaseline.x;
		const cancelDeltaY = clientY - cancelBaseline.y;
		if (!realSwipe) {
			if (Math.sqrt(deltaX * deltaX + deltaY * deltaY) >= 1) {
				realSwipe = true;
				if (locked === null && hasHorizontal && hasVertical) locked = lockAxis(deltaX, deltaY);
			}
		}
		if (!intended) {
			const candidate = candidateDirection(deltaX, deltaY, locked);
			if (candidate && allowed[candidate]) {
				intended = candidate;
				maxDisplacement = swipeDisplacement(candidate, deltaX, deltaY);
				direction = candidate;
				resolveThreshold(candidate);
			}
		} else {
			const current = swipeDisplacement(intended, cancelDeltaX, cancelDeltaY);
			if (current > threshold) {
				cancelled = false;
				direction = intended;
			} else if (!(allowed.left && allowed.right) && !(allowed.up && allowed.down) && maxDisplacement - current >= 10) cancelled = true;
		}
		const damped = dampSwipeDelta(deltaX, deltaY, allowed);
		let nextX = initial.x;
		let nextY = initial.y;
		if (locked === "horizontal") {
			if (hasHorizontal) nextX += damped.x;
		} else if (locked === "vertical") {
			if (hasVertical) nextY += damped.y;
		} else {
			if (hasHorizontal) nextX += damped.x;
			if (hasVertical) nextY += damped.y;
		}
		dragOffset = {
			x: nextX,
			y: nextY
		};
		offset = dragOffset;
		tracker.record(nextX, nextY, validTimeStamp(input.timeStamp));
		emit();
		const details = {
			deltaX: nextX - initial.x,
			deltaY: nextY - initial.y,
			direction: intended
		};
		const progressDirection = dirs.length === 1 ? dirs[0] : intended;
		if (!progressDirection) {
			updateProgress(0, details);
			return;
		}
		const extent = isHorizontalDirection(progressDirection) ? size.width : size.height;
		const scale = initial.scale || 1;
		if (extent <= 0 || scale <= 0) {
			updateProgress(0, details);
			return;
		}
		const displacement = swipeDisplacement(progressDirection, nextX - initial.x, nextY - initial.y);
		if (displacement <= 0) {
			updateProgress(0, details);
			return;
		}
		updateProgress(swipeProgress(displacement, extent, scale), details);
	}
	function move(input) {
		const position = {
			x: input.x,
			y: input.y
		};
		if (!input.fromTouchEvent) {
			const primary = input.buttons % 2 === 1;
			if (primary) sawPrimary = true;
			const lost = input.buttons === 0 && sawPrimary;
			if (input.buttons !== 0 && !primary || lost) {
				cancelInteraction(input);
				return;
			}
		}
		if (!swiping && pending) {
			if (!input.touchLike && (input.defaultPrevented || input.nativeEvent.defaultPrevented)) {
				resetPending();
				return;
			}
			const dirs = options.directions();
			if (options.canStart ? options.canStart(position, {
				nativeEvent: input.nativeEvent,
				direction: dirs.length === 1 ? dirs[0] : void 0
			}) : true) {
				const pendingAt = pendingStart;
				let ignoreScrollableOnStart = false;
				if (input.touchLike) {
					const element = options.element();
					if (pendingAt && element) {
						const target = targetAtPoint(position, input);
						const body = element.ownerDocument.body;
						const scrollTarget = body ? gestureScrollTarget(target, body, dirs) : null;
						if (scrollTarget && (composedContains(element, scrollTarget) || composedContains(scrollTarget, element))) {
							const edge = canSwipeFromScrollEdgeOnPendingMove({
								vertical: scrollMetrics(scrollTarget, "vertical"),
								horizontal: scrollMetrics(scrollTarget, "horizontal")
							}, position.x - pendingAt.x, position.y - pendingAt.y, allowedDirections(dirs));
							if (edge === false) return;
							if (edge === true) ignoreScrollableOnStart = true;
						}
					}
				}
				if (startAt(input, position, {
					ignoreScrollableTarget: ignoreScrollableOnStart,
					ignoreScrollableAncestors: ignoreScrollableOnStart
				})) {
					if (pendingAt && ignoreScrollableOnStart) {
						clearPending();
						dragStart = pendingAt;
						cancelBaseline = pendingAt;
						lastMove = pendingAt;
						firstMove = false;
					} else {
						clearPending();
						fromScrollable = false;
					}
				}
			}
		}
		const previous = lastMove;
		const movement = previous === null ? {
			x: 0,
			y: 0
		} : {
			x: position.x - previous.x,
			y: position.y - previous.y
		};
		lastMove = position;
		moveCore(input, position, movement);
	}
	function end(input) {
		if (!options.enabled()) return;
		const releaseDeltaX = dragOffset.x - initial.x;
		const releaseDeltaY = dragOffset.y - initial.y;
		const releaseDirection = direction ?? intended;
		if (!swiping) {
			resetPending();
			updateProgress(0, {
				deltaX: releaseDeltaX,
				deltaY: releaseDeltaY,
				direction: releaseDirection
			});
			return;
		}
		setSwiping(false);
		realSwipe = false;
		locked = null;
		resetPending();
		sawPrimary = false;
		const element = options.element();
		if (element && !input.fromTouchEvent) changePointerCapture(element, input.pointerId, "releasePointerCapture");
		const endTime = validTimeStamp(input.timeStamp);
		const duration = startTime !== null && endTime !== null && endTime > startTime ? endTime - startTime : 0;
		const average = gestureVelocity(releaseDeltaX, releaseDeltaY, duration);
		const release = tracker.release(dragOffset.x, dragOffset.y, endTime);
		const decision = options.onRelease?.({
			event: input.nativeEvent,
			direction: releaseDirection,
			deltaX: releaseDeltaX,
			deltaY: releaseDeltaY,
			velocityX: average.x,
			velocityY: average.y,
			releaseVelocityX: release.x,
			releaseVelocityY: release.y
		});
		const decided = typeof decision === "boolean";
		const rest = () => {
			dragOffset = {
				x: initial.x,
				y: initial.y
			};
			offset = dragOffset;
			direction = void 0;
			updateProgress(0, {
				deltaX: releaseDeltaX,
				deltaY: releaseDeltaY,
				direction: releaseDirection
			});
			emit();
		};
		if (cancelled && !decided) {
			rest();
			return;
		}
		let close = false;
		let dismissDirection;
		if (decided) {
			close = decision;
			dismissDirection = releaseDirection ?? (options.directions().length === 1 ? options.directions()[0] : void 0);
		} else for (const dir of options.directions()) {
			const delta = isHorizontalDirection(dir) ? releaseDeltaX : releaseDeltaY;
			if (dir === "right" || dir === "down" ? delta > threshold : delta < -threshold) {
				close = true;
				dismissDirection = dir;
				break;
			}
		}
		if (close && dismissDirection) {
			direction = dismissDirection;
			dismissed = true;
			emit();
			options.onDismiss?.(input.nativeEvent, { direction: dismissDirection });
		} else rest();
	}
	return {
		start,
		move,
		end,
		reset,
		snapshot: () => snapshotCache
	};
}
function fromPointer(event, currentTarget) {
	return {
		nativeEvent: event,
		touchLike: event.pointerType === "touch",
		fromTouchEvent: false,
		x: event.clientX,
		y: event.clientY,
		buttons: event.buttons,
		button: event.button,
		pointerId: event.pointerId,
		timeStamp: event.timeStamp,
		target: event.target,
		currentTarget,
		defaultPrevented: event.defaultPrevented,
		preventDefault: () => event.preventDefault()
	};
}
function fromTouch(event, currentTarget) {
	const touch = event.touches[0] ?? event.changedTouches[0];
	if (!touch) return null;
	return {
		nativeEvent: event,
		touchLike: true,
		fromTouchEvent: true,
		x: touch.clientX,
		y: touch.clientY,
		buttons: 0,
		button: 0,
		pointerId: 0,
		timeStamp: event.timeStamp,
		target: event.target,
		currentTarget,
		defaultPrevented: event.defaultPrevented,
		preventDefault: () => {
			if (event.cancelable) event.preventDefault();
		}
	};
}
function isRangeInput(target) {
	return target instanceof Element && target.tagName === "INPUT" && target.type === "range";
}
function isEventOnRangeInput(event) {
	return event.composedPath().some(isRangeInput);
}
/** True when a text field in the popup has a selected range, or a page selection touches the root: a touch then adjusts the selection and must not swipe. */
function ignoreSwipeForTextSelection(doc, root) {
	const active = doc.activeElement;
	if (active && composedContains(root, active) && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
		const { selectionStart, selectionEnd } = active;
		if (selectionStart != null && selectionEnd != null && selectionStart < selectionEnd) return true;
	}
	const selection = doc.getSelection?.();
	if (!selection || selection.isCollapsed) return false;
	const anchor = selection.anchorNode?.nodeType === 1 ? selection.anchorNode : selection.anchorNode?.parentElement;
	const focus = selection.focusNode?.nodeType === 1 ? selection.focusNode : selection.focusNode?.parentElement;
	return selection.containsNode(root, true) || (anchor ? composedContains(root, anchor) : false) || (focus ? composedContains(root, focus) : false);
}
/** True when `target` is inside an element marked `data-base-ui-swipe-ignore`. */
function isSwipeIgnoredTarget(target) {
	return Boolean(target?.closest(`[${SWIPE_IGNORE_ATTRIBUTE}]`));
}
function isDrawerContentTarget(target) {
	return Boolean(target?.closest(`[${DRAWER_CONTENT_ATTRIBUTE}]`));
}
/**
* Wires `gesture` to `viewport`. Mouse and pen: pointer events (a press that starts in marked content or on
* a swipe-ignored element never swipes). Touch: touch events, with Base UI's scroll arbitration: a touch that
* starts on a scroll container swipes only when the container sits at the edge the swipe starts from and the
* finger moves toward dismissal; a mostly-across touch keeps its native cross-axis scroll; range inputs and
* pinch gestures are left alone; and a non-passive `touchmove` on the document stops the page behind from
* scrolling.
*/
function bindSwipe(options) {
	const { viewport, gesture } = options;
	const doc = viewport.ownerDocument;
	let lastPointerType = "";
	let ignoreNextTouchStartFromPen = false;
	let ignoreTouch = false;
	let touchState = null;
	function axis() {
		return isHorizontalDirection(options.swipeDirection()) ? "horizontal" : "vertical";
	}
	let documentMoveListening = false;
	function startDocumentTouchMove() {
		if (documentMoveListening) return;
		documentMoveListening = true;
		doc.addEventListener("touchmove", onDocumentTouchMove, {
			passive: false,
			capture: true
		});
	}
	function stopDocumentTouchMove() {
		if (!documentMoveListening) return;
		documentMoveListening = false;
		doc.removeEventListener("touchmove", onDocumentTouchMove, { capture: true });
	}
	function resetTouchTracking() {
		stopDocumentTouchMove();
		ignoreTouch = false;
		touchState = null;
		lastPointerType = "";
		ignoreNextTouchStartFromPen = false;
	}
	function onPointerDown(event) {
		lastPointerType = event.pointerType;
		ignoreNextTouchStartFromPen = event.pointerType === "pen";
		if (!options.enabled()) return;
		const at = elementAtPoint(doc, event.clientX, event.clientY) ?? targetOf(event);
		if (isSwipeIgnoredTarget(at) || isDrawerContentTarget(at)) return;
		if (event.pointerType === "touch") return;
		gesture.start(fromPointer(event, viewport));
	}
	function onPointerMove(event) {
		if (event.pointerType === "touch") return;
		gesture.move(fromPointer(event, viewport));
	}
	function onPointerUp(event) {
		if (lastPointerType === event.pointerType) lastPointerType = "";
		if (event.pointerType === "touch") return;
		gesture.end(fromPointer(event, viewport));
	}
	function onTouchStart(event) {
		if (lastPointerType === "pen" && ignoreNextTouchStartFromPen) {
			ignoreNextTouchStartFromPen = false;
			ignoreTouch = false;
			touchState = null;
			return;
		}
		if (!options.enabled()) {
			ignoreTouch = false;
			touchState = null;
			return;
		}
		const touch = event.touches[0];
		if (!touch) return;
		if (isEventOnRangeInput(event)) {
			ignoreTouch = false;
			touchState = null;
			return;
		}
		ignoreTouch = isSwipeIgnoredTarget(elementAtPoint(doc, touch.clientX, touch.clientY) ?? targetOf(event));
		if (ignoreTouch) {
			touchState = null;
			return;
		}
		const root = options.root();
		const target = targetOf(event);
		if (root && target && !composedContains(root, target)) {
			ignoreTouch = true;
			touchState = null;
			return;
		}
		const along = axis();
		const across = along === "vertical" ? "horizontal" : "vertical";
		let scrollTarget = null;
		let hasCross = false;
		if (root && target) {
			scrollTarget = findScrollableTouchTarget(target, root, along);
			hasCross = findScrollableTouchTarget(target, root, across) != null;
		}
		let allowSwipe = null;
		if (scrollTarget) allowSwipe = isAtSwipeStartEdge(scrollMetrics(scrollTarget, along), along, options.swipeDirection()) ? null : false;
		touchState = {
			startX: touch.clientX,
			startY: touch.clientY,
			lastX: touch.clientX,
			lastY: touch.clientY,
			scrollTarget,
			hasCrossAxisScrollableContent: hasCross,
			allowSwipe,
			preserveNativeCrossAxisScroll: false
		};
		startDocumentTouchMove();
		const input = fromTouch(event, viewport);
		if (input) gesture.start(input);
	}
	function onTouchMove(event) {
		if (ignoreTouch) return;
		if (isEventOnRangeInput(event)) return;
		if (touchState?.preserveNativeCrossAxisScroll) return;
		if (touchState?.allowSwipe === false || touchState?.scrollTarget != null && !touchState.allowSwipe) return;
		const input = fromTouch(event, viewport);
		if (input) gesture.move(input);
	}
	function onTouchEnd(event) {
		resetTouchTracking();
		const input = fromTouch(event, viewport);
		if (input) gesture.end(input);
	}
	function onDocumentTouchMove(event) {
		if (ignoreTouch) return;
		const state = touchState;
		const touch = event.touches[0];
		if (!touch || !state) return;
		const along = axis();
		const alongDelta = along === "vertical" ? touch.clientY - state.lastY : touch.clientX - state.lastX;
		const remember = () => {
			state.lastX = touch.clientX;
			state.lastY = touch.clientY;
		};
		if (isEventOnRangeInput(event)) {
			state.allowSwipe = false;
			remember();
			return;
		}
		if (event.touches.length === 2) {
			remember();
			return;
		}
		const root = options.root();
		if (!root || ignoreSwipeForTextSelection(doc, root) || !options.enabled()) {
			remember();
			return;
		}
		if (state.preserveNativeCrossAxisScroll) {
			remember();
			return;
		}
		if (state.allowSwipe !== true && state.hasCrossAxisScrollableContent) {
			const alongGesture = along === "vertical" ? touch.clientY - state.startY : touch.clientX - state.startX;
			const acrossGesture = along === "vertical" ? touch.clientX - state.startX : touch.clientY - state.startY;
			if (shouldPreserveCrossAxisScroll(alongGesture, acrossGesture)) {
				state.preserveNativeCrossAxisScroll = true;
				remember();
				return;
			}
		}
		const scrollTarget = state.scrollTarget;
		if (!scrollTarget || scrollTarget === doc.documentElement || scrollTarget === doc.body) {
			if (event.cancelable) event.preventDefault();
			remember();
			return;
		}
		if (!(along === "vertical" ? scrollTarget.scrollHeight > scrollTarget.clientHeight : scrollTarget.scrollWidth > scrollTarget.clientWidth)) {
			if (event.cancelable) event.preventDefault();
			remember();
			return;
		}
		if (alongDelta !== 0) {
			const canSwipe = canSwipeFromScrollEdge(scrollMetrics(scrollTarget, along), along, options.swipeDirection(), alongDelta);
			if (!state.allowSwipe) {
				if (!event.cancelable) state.allowSwipe = false;
				else if (canSwipe) {
					state.allowSwipe = true;
					event.preventDefault();
				} else state.allowSwipe = false;
			} else if (event.cancelable) event.preventDefault();
		}
		remember();
	}
	viewport.addEventListener("pointerdown", onPointerDown);
	viewport.addEventListener("pointermove", onPointerMove);
	viewport.addEventListener("pointerup", onPointerUp);
	viewport.addEventListener("pointercancel", onPointerUp);
	viewport.addEventListener("touchstart", onTouchStart, { passive: true });
	viewport.addEventListener("touchmove", onTouchMove, { passive: true });
	viewport.addEventListener("touchend", onTouchEnd);
	viewport.addEventListener("touchcancel", onTouchEnd);
	return { destroy: () => {
		viewport.removeEventListener("pointerdown", onPointerDown);
		viewport.removeEventListener("pointermove", onPointerMove);
		viewport.removeEventListener("pointerup", onPointerUp);
		viewport.removeEventListener("pointercancel", onPointerUp);
		viewport.removeEventListener("touchstart", onTouchStart);
		viewport.removeEventListener("touchmove", onTouchMove);
		viewport.removeEventListener("touchend", onTouchEnd);
		viewport.removeEventListener("touchcancel", onTouchEnd);
		stopDocumentTouchMove();
	} };
}
/** CSS variables a swipe writes at a high rate, registered once as non-inheriting so a deep popup does not restyle every descendant on each frame. Descendants that need a value opt in with `inherit`. */
const SWIPE_LENGTH_PROPERTIES = [
	"--drawer-swipe-movement-x",
	"--drawer-swipe-movement-y",
	"--drawer-snap-point-offset"
];
const SWIPE_NUMBER_PROPERTIES = [{
	name: "--drawer-swipe-progress",
	initialValue: "0"
}, {
	name: "--drawer-swipe-strength",
	initialValue: "1"
}];
let swipePropertiesRegistered = false;
/** Registers the swipe CSS variables as non-inheriting (`CSS.registerProperty`), once per page; a no-op where the API is missing. */
function registerSwipeCssProperties() {
	if (swipePropertiesRegistered) return;
	swipePropertiesRegistered = true;
	if (typeof CSS === "undefined" || !("registerProperty" in CSS)) return;
	const register = (descriptor) => {
		try {
			CSS.registerProperty(descriptor);
		} catch {}
	};
	for (const name of SWIPE_LENGTH_PROPERTIES) register({
		name,
		syntax: "<length>",
		inherits: false,
		initialValue: "0px"
	});
	for (const { name, initialValue } of SWIPE_NUMBER_PROPERTIES) register({
		name,
		syntax: "<number>",
		inherits: false,
		initialValue
	});
}
//#endregion
export { DRAWER_CONTENT_ATTRIBUTE, SWIPE_IGNORE_ATTRIBUTE, bindSwipe, createSwipeGesture, elementAtPoint, elementTransform, findScrollableTouchTarget, ignoreSwipeForTextSelection, isSwipeIgnoredTarget, registerSwipeCssProperties };
