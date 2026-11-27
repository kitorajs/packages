//#region src/core/popup-viewport.ts
/** An offset smaller than this (px) on an axis counts as no movement on it, as Base UI's. */
const ACTIVATION_DIRECTION_TOLERANCE = 5;
/** How far the centre of `to` is from the centre of `from`. */
function relativeOffset(from, to) {
	return {
		horizontal: to.left + to.width / 2 - (from.left + from.width / 2),
		vertical: to.top + to.height / 2 - (from.top + from.height / 2)
	};
}
function word(value, positive, negative) {
	if (value > 5) return positive;
	if (value < -5) return negative;
	return "";
}
/** The `data-activation-direction` value for a move of `offset`: `"right down"`, `"left "`, `" up"`, or `undefined` when there is no move to describe. */
function activationDirection(offset) {
	if (!offset) return void 0;
	return `${word(offset.horizontal, "right", "left")} ${word(offset.vertical, "down", "up")}`;
}
/** Steps the bookkeeping in `ContentKeyMemory`: returns the new memory and whether the content key must change (`bump`). */
function nextContentKeyMemory(previous, triggerId, payload) {
	const triggerChanged = triggerId !== previous.triggerId;
	const payloadChanged = payload !== previous.payload;
	if (triggerChanged) return {
		memory: {
			triggerId,
			payload,
			pendingPayload: !payloadChanged
		},
		bump: true
	};
	if (previous.pendingPayload && payloadChanged) return {
		memory: {
			triggerId,
			payload,
			pendingPayload: false
		},
		bump: true
	};
	return {
		memory: {
			triggerId,
			payload,
			pendingPayload: previous.pendingPayload
		},
		bump: false
	};
}
//#endregion
export { ACTIVATION_DIRECTION_TOLERANCE, activationDirection, nextContentKeyMemory, relativeOffset };
