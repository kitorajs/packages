"use client";
import { LARGE_STEP_FACTOR, createChangeEventDetails, numberFieldModelOptions, useNumberFieldModel, useNumberFieldRootContext } from "@kitora/primitives/react";
//#region src/react/use-number-field.ts
/** The prop-getter shape of a number field's model. */
function numberFieldState(model) {
	const { value, step, min, max, largeStep } = model;
	const stepBy = (amount, direction) => {
		if (model.disabled || model.readOnly) return;
		model.allowInputSyncRef.current = true;
		model.incrementValue(amount, {
			direction,
			currentValue: model.parse(model.inputValue) ?? value,
			reason: "keyboard"
		});
	};
	const perform = (action) => {
		if (model.disabled || model.readOnly) return;
		switch (action) {
			case "increment": return stepBy(step, 1);
			case "decrement": return stepBy(step, -1);
			case "incrementLarge": return stepBy(largeStep, 1);
			case "decrementLarge": return stepBy(largeStep, -1);
			case "toMin":
				if (min !== void 0) model.setValue(min, createChangeEventDetails("keyboard"));
				return;
			case "toMax": if (max !== void 0) model.setValue(max, createChangeEventDetails("keyboard"));
		}
	};
	return {
		value,
		inputValue: model.inputValue,
		formatted: model.formatted,
		min,
		max,
		step,
		disabled: model.disabled,
		readOnly: model.readOnly,
		canIncrement: model.canIncrement,
		canDecrement: model.canDecrement,
		setInputValue: model.setInputText,
		commit: () => model.commit("input-blur") ?? model.value,
		perform,
		increment: () => perform("increment"),
		decrement: () => perform("decrement"),
		onChange: model.handleChange,
		onKeyDown: model.handleKeyDown,
		onBlur: () => {
			model.commit("input-blur");
		},
		inputRef: (element) => {
			model.inputRef.current = element;
		}
	};
}
/** The number field's state and handlers (see file header). */
function useNumberField(options = {}) {
	return numberFieldState(useNumberFieldModel(numberFieldModelOptions(options)));
}
/** The state of the enclosing `NumberField.Root` in this kit's shape, and the input's id (for a part that is not one of the primitives' own). */
function useNumberFieldContextState() {
	const model = useNumberFieldRootContext();
	return {
		...numberFieldState(model),
		inputId: model.id ?? void 0
	};
}
//#endregion
export { LARGE_STEP_FACTOR, numberFieldModelOptions, numberFieldState, useNumberField, useNumberFieldContextState };
