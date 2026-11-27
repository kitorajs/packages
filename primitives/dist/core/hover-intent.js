//#region src/core/hover-intent.ts
/** Pointer types that hover: a mouse, or none known yet (a synthetic `mouseenter` before any pointer event). */
function isMouseLike(pointerType) {
	return pointerType === void 0 || pointerType === "" || pointerType === "mouse";
}
/** Creates the hover-intent state machine for one popup, following the rules at the top of this file. */
function createHoverIntent(options) {
	let cancelOpenChange = null;
	let cancelRest = null;
	let blockMove = false;
	let closedByHover = false;
	let pointerType;
	function clearOpenChange() {
		cancelOpenChange?.();
		cancelOpenChange = null;
	}
	function clearRest() {
		cancelRest?.();
		cancelRest = null;
	}
	function closeWithDelay(type) {
		const closeDelay = isMouseLike(type ?? pointerType) ? options.closeDelay() : 0;
		clearOpenChange();
		if (closeDelay > 0) cancelOpenChange = options.scheduler.start(closeDelay, () => {
			cancelOpenChange = null;
			options.close();
		});
		else options.close();
	}
	return {
		enter(type) {
			pointerType = type;
			clearOpenChange();
			blockMove = false;
			if (!isMouseLike(type)) return;
			const restMs = options.restMs();
			const openDelay = options.openDelay();
			const open = options.isOpen();
			if (!open && options.isClosing() && closedByHover) {
				options.open();
				return;
			}
			if (restMs > 0 && !openDelay) return;
			if (openDelay) cancelOpenChange = options.scheduler.start(openDelay, () => {
				cancelOpenChange = null;
				if (!options.isOpen()) options.open();
			});
			else if (!open) options.open();
		},
		move(type) {
			pointerType = type;
			if (!isMouseLike(type)) return;
			const restMs = options.restMs();
			if (options.isOpen() || restMs === 0) return;
			clearRest();
			cancelRest = options.scheduler.start(restMs, () => {
				cancelRest = null;
				if (options.isClickLikeOpen()) return;
				if (!blockMove && !options.isOpen()) options.open();
			});
		},
		leave(type) {
			pointerType = type;
			clearRest();
			if (!options.isOpen() && !options.isClosing()) {
				clearOpenChange();
				return;
			}
			if (options.isClickLikeOpen()) return;
			closeWithDelay(type);
		},
		retarget(type) {
			pointerType = type;
			if (!isMouseLike(type)) return false;
			if (!options.isOpen() && !(options.isClosing() && closedByHover)) return false;
			clearOpenChange();
			clearRest();
			blockMove = false;
			return true;
		},
		enterPopup() {
			clearOpenChange();
		},
		closeWithDelay,
		openChanged(open, byHover) {
			if (!open) {
				closedByHover = byHover;
				clearOpenChange();
				clearRest();
				blockMove = true;
			} else closedByHover = false;
		},
		dispose() {
			clearOpenChange();
			clearRest();
		}
	};
}
//#endregion
export { createHoverIntent, isMouseLike };
