"use client";
import { createChangeEventDetails, createGenericEventDetails } from "../eventDetails.js";
import { isTouchLikePointerType, usePressAndHold } from "../usePressAndHold.js";
//#region src/react/number-field/use-number-field-button.ts
const CHANGE_VALUE_TICK_DELAY = 60;
const START_AUTO_CHANGE_DELAY = 400;
const SCROLLING_POINTER_MOVE_DISTANCE = 8;
function useNumberFieldButton(model, isIncrement, disabled) {
	const { allowInputSyncRef, getStepAmount, id, incrementValue, inputRef, inputValue, lastChangedValueRef, onValueCommitted, parse, readOnly, setValue, valueRef } = model;
	const pressReason = isIncrement ? "increment-press" : "decrement-press";
	const direction = isIncrement ? 1 : -1;
	/** The input may be typed in but not blurred yet: its text is the value the step starts from. */
	function commitTyped(native) {
		allowInputSyncRef.current = true;
		const parsed = parse(inputValue);
		if (parsed === null) return;
		setValue(parsed, createChangeEventDetails(pressReason, native, void 0, { direction }));
	}
	const { pointerHandlers, shouldSkipClick } = usePressAndHold({
		disabled: disabled || readOnly,
		elementRef: inputRef,
		tickDelay: CHANGE_VALUE_TICK_DELAY,
		startDelay: START_AUTO_CHANGE_DELAY,
		scrollDistance: SCROLLING_POINTER_MOVE_DISTANCE,
		tick: (event) => incrementValue(getStepAmount(event), {
			direction,
			event,
			reason: pressReason
		}),
		onStop: (event) => onValueCommitted(lastChangedValueRef.current ?? valueRef.current, createGenericEventDetails(pressReason, event))
	});
	return {
		"aria-readonly": readOnly || void 0,
		"aria-label": isIncrement ? "Increase" : "Decrease",
		"aria-controls": id ?? void 0,
		tabIndex: -1,
		style: {
			WebkitUserSelect: "none",
			userSelect: "none"
		},
		...pointerHandlers,
		onClick(event) {
			if (event.defaultPrevented || disabled || readOnly || shouldSkipClick(event)) return;
			commitTyped(event.nativeEvent);
			const previous = valueRef.current;
			incrementValue(getStepAmount(event), {
				direction,
				event: event.nativeEvent,
				reason: pressReason
			});
			const committed = lastChangedValueRef.current ?? valueRef.current;
			if (committed !== previous) onValueCommitted(committed, createGenericEventDetails(pressReason, event.nativeEvent));
		},
		onPointerDown(event) {
			const isMainButton = !event.button || event.button === 0;
			if (event.defaultPrevented || readOnly || !isMainButton || disabled) return;
			commitTyped(event.nativeEvent);
			if (!isTouchLikePointerType(event.pointerType)) inputRef.current?.focus();
			pointerHandlers.onPointerDown(event);
		}
	};
}
//#endregion
export { useNumberFieldButton };
