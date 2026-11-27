//#region src/dom/keyboard-mode.ts
/** One arrow step, in desktop pixels; Shift takes `KEYBOARD_BIG_STEP_PX`. */
const KEYBOARD_STEP_PX = 10;
/** One Shift+arrow step, in desktop pixels. */
const KEYBOARD_BIG_STEP_PX = 50;
/** The unit direction of each arrow key; physical, like the snap zones (W108). */
const ARROW_DIRECTIONS = {
	ArrowLeft: {
		x: -1,
		y: 0
	},
	ArrowRight: {
		x: 1,
		y: 0
	},
	ArrowUp: {
		x: 0,
		y: -1
	},
	ArrowDown: {
		x: 0,
		y: 1
	}
};
/** Routes keys to `manager`'s keyboard mode while one runs; returns the detach. */
function attachKeyboardModes(manager, doc) {
	const onKey = (event) => {
		if (manager.getSnapshot().mode === null || event.isComposing) return;
		const direction = ARROW_DIRECTIONS[event.key];
		if (direction) {
			const step = event.shiftKey ? 50 : 10;
			manager.stepMode({
				x: direction.x * step,
				y: direction.y * step
			});
		} else if (event.key === "Enter") manager.endMode(true);
		else if (event.key === "Escape") manager.endMode(false);
		else return;
		event.preventDefault();
		event.stopPropagation();
	};
	const onPress = () => {
		if (manager.getSnapshot().mode !== null) manager.endMode(true);
	};
	doc.addEventListener("keydown", onKey, true);
	doc.addEventListener("pointerdown", onPress, true);
	return () => {
		doc.removeEventListener("keydown", onKey, true);
		doc.removeEventListener("pointerdown", onPress, true);
	};
}
//#endregion
export { KEYBOARD_BIG_STEP_PX, KEYBOARD_STEP_PX, attachKeyboardModes };
