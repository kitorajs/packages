"use client";
import { clampNumber, intlNumberFormatter, toValidatedNumber } from "../../core/number.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useStableCallback } from "../useStableCallback.js";
import { fieldValidityMapping, useFieldRootContext } from "../field/context.js";
import { useLabelableId } from "../field/labelable.js";
import { createChangeEventDetails, createGenericEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import * as React from "react";
//#region src/react/number-field/use-number-field.ts
/** The state keys that are not attributes. */
const numberFieldStateAttributes = {
	inputValue: () => null,
	value: () => null,
	...fieldValidityMapping
};
/** Whether a reason is a direct text entry (the value may then be left out of range). */
const TYPING_REASONS = /* @__PURE__ */ new Set([
	"input-change",
	"input-blur",
	"input-paste",
	"input-clear",
	"none"
]);
/** The reasons that report a change even when the value did not move (the text moved: clamped, snapped, re-formatted). */
const REPORT_UNCHANGED_REASONS = /* @__PURE__ */ new Set([
	"input-blur",
	"input-clear",
	"none"
]);
/** See the file comment. */
function useNumberFieldModel(params) {
	const { id: idProp, min, max, smallStep = .1, step: stepProp = 1, largeStep = 10, required = false, disabled: disabledProp = false, readOnly = false, name: nameProp, defaultValue, value: valueProp, onValueChange: onValueChangeProp, onValueCommitted: onValueCommittedProp, allowWheelScrub = false, snapOnStep = false, allowOutOfRange = false, format, locale, formatter = intlNumberFormatter, commitOnInput = true, clampOnBlur, snapGrid = "amount", emptyStart = "zero" } = params;
	const { setDirty, validityData, disabled: fieldDisabled, setFilled, name: fieldName, state: fieldState } = useFieldRootContext();
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const step = stepProp === "any" ? 1 : stepProp;
	const [isScrubbing, setIsScrubbing] = React.useState(false);
	const inputRef = React.useRef(null);
	const id = useLabelableId({ id: idProp });
	const [valueUnwrapped, setValueUnwrapped] = useControlled({
		controlled: valueProp,
		default: defaultValue ?? null,
		name: "NumberField",
		state: "value"
	});
	const value = valueUnwrapped ?? null;
	const valueRef = React.useRef(value);
	useIsoLayoutEffect(() => {
		valueRef.current = value;
	}, [value]);
	useIsoLayoutEffect(() => {
		setFilled(value !== null);
	}, [setFilled, value]);
	const formatRef = React.useRef(format);
	useIsoLayoutEffect(() => {
		formatRef.current = format;
	}, [format]);
	const show = (next) => next === null ? "" : formatter.format(next, locale, format);
	const [inputValue, setInputValue] = React.useState(() => show(value));
	const [, forceRender] = React.useReducer((count) => count + 1, 0);
	const allowInputSyncRef = React.useRef(true);
	const hasPendingCommitRef = React.useRef(false);
	const lastChangedValueRef = React.useRef(null);
	const onValueCommitted = useStableCallback((next, details) => {
		hasPendingCommitRef.current = false;
		onValueCommittedProp?.(next, details);
	});
	const getStepAmount = useStableCallback((event) => {
		if (event?.altKey) return smallStep;
		if (event?.shiftKey) return largeStep;
		return step;
	});
	const setValue = useStableCallback((unvalidated, details) => {
		const keys = details.event;
		const direction = details.direction;
		const reason = details.reason;
		const commits = reason === "input-blur" || reason === "keyboard" && direction === void 0;
		const shouldClamp = !(TYPING_REASONS.has(reason) || commits) || (commits ? clampOnBlur ?? !allowOutOfRange : !allowOutOfRange);
		const amount = details.amount ?? getStepAmount(keys);
		const validated = toValidatedNumber(unvalidated, {
			step: direction ? amount * direction : void 0,
			snapGrid: snapGrid === "step" ? step : void 0,
			format: formatRef.current,
			min,
			max,
			snapOnStep,
			small: keys?.altKey ?? false,
			clamp: shouldClamp
		});
		const current = valueRef.current;
		const shouldFireChange = validated !== current || REPORT_UNCHANGED_REASONS.has(reason) && (unvalidated !== current || !allowInputSyncRef.current);
		if (shouldFireChange) {
			lastChangedValueRef.current = validated;
			onValueChangeProp?.(validated, details);
			if (details.isCanceled) return shouldFireChange;
			setValueUnwrapped(validated);
			valueRef.current = validated;
			setDirty(validated !== validityData.initialValue);
			hasPendingCommitRef.current = true;
		}
		if (allowInputSyncRef.current) setInputValue(show(validated));
		forceRender();
		return shouldFireChange;
	});
	const incrementValue = useStableCallback((amount, { direction, currentValue, event, reason }) => {
		const previous = currentValue == null ? valueRef.current : currentValue;
		const next = typeof previous === "number" ? previous + amount * direction : emptyStart === "bound" ? direction === 1 ? min ?? 0 : max ?? 0 : Math.max(0, min ?? 0);
		const native = event && "nativeEvent" in event ? event.nativeEvent : event;
		return setValue(next, createChangeEventDetails(reason, native, void 0, {
			direction,
			amount
		}));
	});
	useIsoLayoutEffect(() => {
		if (!allowInputSyncRef.current) return;
		const next = show(value);
		if (next !== inputValue) setInputValue(next);
	});
	const parse = (text) => formatter.parse(text, locale, format);
	const setInputText = (text) => {
		if (formatter.accepts && !formatter.accepts(text, locale, format)) return false;
		setInputValue(text);
		return true;
	};
	const commit = (reason, event) => {
		const hadManualInput = !allowInputSyncRef.current;
		const hadPending = hasPendingCommitRef.current;
		const before = valueRef.current;
		allowInputSyncRef.current = true;
		const commitDetails = createGenericEventDetails(reason, event);
		if (inputValue.trim() === "") {
			setValue(null, createChangeEventDetails("input-clear", event));
			onValueCommitted(null, createGenericEventDetails("input-clear", event));
			return null;
		}
		const parsed = parse(inputValue);
		if (parsed === null) {
			setValue(null, createChangeEventDetails("input-clear", event));
			onValueCommitted(null, createGenericEventDetails("input-clear", event));
			return null;
		}
		const next = clampOnBlur ?? !allowOutOfRange ? clampNumber(parsed, min, max) : parsed;
		if (valueRef.current !== next) setValue(next, createChangeEventDetails(reason, event));
		const stored = valueRef.current;
		if (hadManualInput || stored !== before || hadPending) onValueCommitted(stored, commitDetails);
		setInputValue(show(stored));
		return stored;
	};
	const handleChange = (event) => {
		if (event.nativeEvent.defaultPrevented) return;
		const typed = event.currentTarget.value;
		if (typed.trim() === "") {
			allowInputSyncRef.current = false;
			setInputValue(typed);
			if (commitOnInput) setValue(null, createChangeEventDetails("input-clear", event.nativeEvent));
			return;
		}
		if (!setInputText(typed)) return;
		allowInputSyncRef.current = false;
		if (!commitOnInput) return;
		const parsed = parse(typed);
		if (parsed !== null) setValue(parsed, createChangeEventDetails("input-change", event.nativeEvent));
	};
	const handleKeyDown = (event) => {
		if (event.defaultPrevented || readOnly || disabled) return;
		const native = event.nativeEvent;
		if (event.key === "Enter") {
			commit("keyboard", native);
			return;
		}
		if (event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
		const committedDetails = () => createGenericEventDetails("keyboard", native);
		const typedValue = allowInputSyncRef.current ? void 0 : parse(inputValue);
		if (event.key === "ArrowUp" || event.key === "ArrowDown" || event.key === "PageUp" || event.key === "PageDown") {
			event.preventDefault();
			allowInputSyncRef.current = true;
			const up = event.key === "ArrowUp" || event.key === "PageUp";
			const amount = event.key === "PageUp" || event.key === "PageDown" ? largeStep : getStepAmount(event);
			incrementValue(amount, {
				direction: up ? 1 : -1,
				currentValue: typedValue,
				event: native,
				reason: "keyboard"
			});
			onValueCommitted(lastChangedValueRef.current ?? valueRef.current, committedDetails());
			return;
		}
		if (event.key === "Home" && min !== void 0 || event.key === "End" && max !== void 0) {
			event.preventDefault();
			allowInputSyncRef.current = true;
			setValue(event.key === "Home" ? min ?? null : max ?? null, createChangeEventDetails("keyboard", native));
			onValueCommitted(lastChangedValueRef.current ?? valueRef.current, committedDetails());
		}
	};
	const handlePaste = (event) => {
		if (event.defaultPrevented || readOnly || disabled) return;
		event.preventDefault();
		const pasted = event.clipboardData.getData("text/plain");
		const parsed = parse(pasted);
		if (parsed === null) return;
		allowInputSyncRef.current = false;
		setInputValue(pasted);
		if (commitOnInput) setValue(parsed, createChangeEventDetails("input-paste", event.nativeEvent));
	};
	const stepWheel = useStableCallback((event) => {
		const element = inputRef.current;
		if (event.ctrlKey || !element || element.ownerDocument.activeElement !== element || event.deltaY === 0) return;
		event.preventDefault();
		allowInputSyncRef.current = true;
		incrementValue(getStepAmount(event), {
			direction: event.deltaY > 0 ? -1 : 1,
			event,
			reason: "wheel"
		});
	});
	React.useEffect(() => {
		const element = inputRef.current;
		if (disabled || readOnly || !allowWheelScrub || !element) return void 0;
		element.addEventListener("wheel", stepWheel);
		return () => element.removeEventListener("wheel", stepWheel);
	}, [
		allowWheelScrub,
		disabled,
		readOnly,
		stepWheel
	]);
	const canIncrement = !disabled && !readOnly && (max === void 0 || value === null || clampNumber(value, min, max) < max);
	const canDecrement = !disabled && !readOnly && (min === void 0 || value === null || clampNumber(value, min, max) > min);
	return {
		id,
		inputRef,
		inputValue,
		value,
		valueRef,
		min,
		max,
		step,
		smallStep,
		largeStep,
		disabled,
		readOnly,
		required,
		name,
		state: React.useMemo(() => ({
			...fieldState,
			disabled,
			readOnly,
			required,
			value,
			inputValue,
			scrubbing: isScrubbing
		}), [
			fieldState,
			disabled,
			readOnly,
			required,
			value,
			inputValue,
			isScrubbing
		]),
		formatted: show(value),
		canIncrement,
		canDecrement,
		isScrubbing,
		setIsScrubbing,
		allowInputSyncRef,
		lastChangedValueRef,
		hasPendingCommitRef,
		onValueCommitted,
		getStepAmount,
		setValue,
		incrementValue,
		parse,
		setInputText,
		commit,
		handleChange,
		handleKeyDown,
		handlePaste
	};
}
//#endregion
export { numberFieldStateAttributes, useNumberFieldModel };
