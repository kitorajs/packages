"use client";
import { clamp, formatNumber } from "../core/math.js";
import { valueToPercent } from "../core/progress.js";
import { defaultValueText, hasMinimumDistance, isSliderKey, nearestThumbIndex, resolveThumbCollision, sliderKeyValue, sliderValueFor, sliderValueFromPointer } from "../core/slider.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useDefaultLocale } from "./hydration-defaults.js";
import { useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { useDirection } from "./direction.js";
import { fieldValidityMapping, useFieldRootContext, useFormContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import { useLabel, useLabelableContext, useLabelableId } from "./field/labelable.js";
import { useRegisterFieldControl } from "./field/register-control.js";
import { createChangeEventDetails, createGenericEventDetails } from "./eventDetails.js";
import { useControlled } from "./useControlled.js";
import { visuallyHidden } from "./visuallyHidden.js";
import { useValueChanged } from "./useValueChanged.js";
import { useItemRegistry, useRegisteredItem } from "./useItemRegistry.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/slider.tsx
const SliderRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") SliderRootContext.displayName = "SliderRootContext";
function useSliderRootContext() {
	const context = React.useContext(SliderRootContext);
	if (!context) throw new Error("kitora: Slider parts must be placed within <Slider.Root>.");
	return context;
}
const noAttributes = () => null;
/** Slider state keys that are not attributes: the numbers are on the thumb's input, not on every element. */
const sliderAttributes = {
	...fieldValidityMapping,
	activeThumbIndex: noAttributes,
	max: noAttributes,
	min: noAttributes,
	minStepsBetweenValues: noAttributes,
	step: noAttributes,
	values: noAttributes
};
function sameValue(a, b) {
	if (typeof a === "number" && typeof b === "number") return a === b;
	if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
	return false;
}
function ownerDocument(node) {
	return node?.ownerDocument ?? document;
}
/** `:focus-visible`, treating jsdom (which does not match it on a focused element) and old browsers as matching. */
function matchesFocusVisible(element) {
	if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return true;
	try {
		return element.matches(":focus-visible");
	} catch {
		return true;
	}
}
/** The slider: owns the value and shares it with the control, thumbs and indicator. */
const SliderRoot = /* @__PURE__ */ React.forwardRef(function SliderRoot(componentProps, forwardedRef) {
	const { "aria-labelledby": ariaLabelledByProp, className, defaultValue, disabled: disabledProp = false, id: idProp, format, largeStep = 10, locale: localeProp, render, max = 100, min = 0, minStepsBetweenValues = 0, form, name: nameProp, onValueChange: onValueChangeProp, onValueCommitted: onValueCommittedProp, orientation = "horizontal", step = 1, thumbCollisionBehavior = "push", thumbAlignment = "center", value: valueProp, style, ...elementProps } = componentProps;
	const defaultLocale = useDefaultLocale();
	const locale = localeProp ?? defaultLocale;
	const id = useId$1(idProp);
	const rootLabelId = `${id}-label`;
	const onValueChange = useStableCallback(onValueChangeProp);
	const onValueCommitted = useStableCallback(onValueCommittedProp);
	const { clearErrors } = useFormContext();
	const { state: fieldState, disabled: fieldDisabled, name: fieldName, setTouched, setDirty, validityData, shouldValidateOnChange, validation } = useFieldRootContext();
	const { labelId: fieldLabelId } = useLabelableContext();
	const [labelId, setLabelId] = React.useState();
	const ariaLabelledby = ariaLabelledByProp ?? fieldLabelId ?? labelId;
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const [valueUnwrapped, setValueUnwrapped] = useControlled({
		controlled: valueProp,
		default: defaultValue ?? min,
		name: "Slider"
	});
	const sliderRef = React.useRef(null);
	const controlRef = React.useRef(null);
	const thumbs = useItemRegistry();
	useRegisterFieldControl(controlRef, {
		id,
		value: valueUnwrapped
	});
	useValueChanged(valueUnwrapped, () => {
		clearErrors(name);
		if (shouldValidateOnChange()) validation.commit(valueUnwrapped);
		else validation.commit(valueUnwrapped, true);
		const initialValue = validityData.initialValue;
		const isDirty = Array.isArray(valueUnwrapped) && Array.isArray(initialValue) ? !sameValue(valueUnwrapped, initialValue) : valueUnwrapped !== initialValue;
		setDirty(isDirty);
	});
	const pressedInputRef = React.useRef(null);
	const pressedThumbCenterOffsetRef = React.useRef(null);
	const pressedThumbIndexRef = React.useRef(-1);
	const pressedValuesRef = React.useRef(null);
	const lastChangedValueRef = React.useRef(null);
	const lastChangeReasonRef = React.useRef("none");
	const [active, setActiveState] = React.useState(-1);
	const [lastUsedThumbIndex, setLastUsedThumbIndex] = React.useState(-1);
	const [dragging, setDragging] = React.useState(false);
	const [indicatorPosition, setIndicatorPosition] = React.useState([void 0, void 0]);
	const [thumbInputIds, setThumbInputIds] = React.useState([]);
	const setActive = useStableCallback((index) => {
		setActiveState(index);
		if (index !== -1) setLastUsedThumbIndex(index);
	});
	const setThumbInputId = React.useCallback((index, inputId) => {
		setThumbInputIds((previous) => {
			if (previous[index] === inputId) return previous;
			const next = previous.slice();
			next[index] = inputId;
			return next;
		});
	}, []);
	const range = Array.isArray(valueUnwrapped);
	const values = React.useMemo(() => Array.isArray(valueUnwrapped) ? valueUnwrapped.toSorted((a, b) => a - b) : [clamp(valueUnwrapped, min, max)], [
		valueUnwrapped,
		min,
		max
	]);
	const setValue = useStableCallback((newValue, details) => {
		if (typeof newValue === "number" && Number.isNaN(newValue)) return;
		if (sameValue(newValue, valueUnwrapped)) return;
		const changeDetails = details ?? createChangeEventDetails("none", void 0, void 0, { activeThumbIndex: -1 });
		lastChangeReasonRef.current = changeDetails.reason;
		lastChangedValueRef.current = newValue;
		onValueChange(newValue, changeDetails);
		if (changeDetails.isCanceled) return;
		setValueUnwrapped(newValue);
	});
	const handleInputChange = useStableCallback((valueInput, index, event) => {
		const newValue = sliderValueFor(valueInput, index, min, max, range, values);
		if (!hasMinimumDistance(newValue, step, minStepsBetweenValues)) return;
		const reason = "key" in event ? "keyboard" : "input-change";
		setValue(newValue, createChangeEventDetails(reason, event.nativeEvent, void 0, { activeThumbIndex: index }));
		setTouched(true);
		onValueCommitted(lastChangedValueRef.current ?? newValue, createGenericEventDetails(reason, event.nativeEvent));
	});
	useIsoLayoutEffect(() => {
		const focused = ownerDocument(sliderRef.current).activeElement;
		if (disabled && focused instanceof HTMLElement && sliderRef.current?.contains(focused)) focused.blur();
	}, [disabled]);
	if (disabled && active !== -1) setActive(-1);
	const state = React.useMemo(() => ({
		...fieldState,
		activeThumbIndex: active,
		disabled,
		dragging,
		orientation,
		max,
		min,
		minStepsBetweenValues,
		step,
		values
	}), [
		fieldState,
		active,
		disabled,
		dragging,
		max,
		min,
		minStepsBetweenValues,
		orientation,
		step,
		values
	]);
	const context = React.useMemo(() => ({
		active,
		controlRef,
		disabled,
		dragging,
		format,
		handleInputChange,
		indicatorPosition,
		inset: thumbAlignment !== "center",
		labelId: ariaLabelledby,
		rootLabelId,
		largeStep,
		lastUsedThumbIndex,
		lastChangedValueRef,
		lastChangeReasonRef,
		form,
		locale,
		max,
		min,
		minStepsBetweenValues,
		name,
		onValueCommitted,
		orientation,
		pressedInputRef,
		pressedThumbCenterOffsetRef,
		pressedThumbIndexRef,
		pressedValuesRef,
		setActive,
		setDragging,
		setIndicatorPosition,
		setLabelId,
		setThumbInputId,
		setValue,
		state,
		step,
		thumbCollisionBehavior,
		thumbInputIds,
		thumbs,
		values
	}), [
		active,
		ariaLabelledby,
		disabled,
		dragging,
		format,
		handleInputChange,
		indicatorPosition,
		largeStep,
		lastUsedThumbIndex,
		form,
		locale,
		max,
		min,
		minStepsBetweenValues,
		name,
		onValueCommitted,
		orientation,
		rootLabelId,
		setActive,
		setThumbInputId,
		setValue,
		state,
		step,
		thumbAlignment,
		thumbCollisionBehavior,
		thumbInputIds,
		thumbs,
		values
	]);
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: [forwardedRef, sliderRef],
		props: [
			{
				"aria-labelledby": ariaLabelledby,
				id,
				role: "group"
			},
			validation.getValidationProps,
			elementProps
		],
		stateAttributesMapping: sliderAttributes
	});
	return /* @__PURE__ */ jsx(SliderRootContext.Provider, {
		value: context,
		children: element
	});
});
if (process.env.NODE_ENV !== "production") SliderRoot.displayName = "SliderRoot";
/** Border and padding along the slider axis, start and end, from the control's computed style. */
function controlOffsets(styles, vertical) {
	if (!styles) return {
		start: 0,
		end: 0
	};
	const size = (value) => {
		const parsed = value == null ? 0 : Number.parseFloat(value);
		return Number.isNaN(parsed) ? 0 : parsed;
	};
	const start = vertical ? "Top" : "InlineStart";
	const end = vertical ? "Bottom" : "InlineEnd";
	const read = (side) => size(styles[`border${side}Width`]) + size(styles[`padding${side}`]);
	return {
		start: read(start),
		end: read(end)
	};
}
function midpoint(element) {
	const rect = element.getBoundingClientRect();
	return {
		x: (rect.left + rect.right) / 2,
		y: (rect.top + rect.bottom) / 2
	};
}
/** Moves a drag needs before it counts as intentional (`data-dragging` appears after this many). */
const INTENTIONAL_DRAG_MOVES = 2;
/** The pressable area: the track and the thumbs sit in it. */
const SliderControl = /* @__PURE__ */ React.forwardRef(function SliderControl(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const { disabled, dragging, inset, lastChangedValueRef, lastChangeReasonRef, max, min, minStepsBetweenValues, onValueCommitted, orientation, pressedInputRef, pressedThumbCenterOffsetRef, pressedThumbIndexRef, pressedValuesRef, controlRef: rootControlRef, setActive, setDragging, setValue, state, step, thumbCollisionBehavior, thumbs, values } = useSliderRootContext();
	const direction = useDirection();
	const range = values.length > 1;
	const vertical = orientation === "vertical";
	const controlRef = React.useRef(null);
	const stylesRef = React.useRef(null);
	const setControl = useStableCallback((element) => {
		controlRef.current = element;
		rootControlRef.current = element;
		if (element && stylesRef.current === null) stylesRef.current = getComputedStyle(element);
	});
	const moveCountRef = React.useRef(0);
	const insetThumbOffsetRef = React.useRef(0);
	const latestValuesRef = React.useRef(values);
	const focusFrameRef = React.useRef(-1);
	const updatePressedThumb = useStableCallback((index) => {
		pressedThumbIndexRef.current = index;
		const thumb = thumbs.getElements()[index];
		if (!thumb) {
			pressedThumbCenterOffsetRef.current = null;
			pressedInputRef.current = null;
			return;
		}
		pressedInputRef.current = thumb.querySelector("input[type=\"range\"]");
	});
	const fingerState = useStableCallback((x, y) => {
		const control = controlRef.current;
		if (!control) return null;
		const rect = control.getBoundingClientRect();
		const offsets = controlOffsets(stylesRef.current, vertical);
		const next = sliderValueFromPointer({
			x,
			y,
			rect,
			vertical,
			rtl: direction === "rtl",
			offsetStart: offsets.start,
			offsetEnd: offsets.end,
			insetThumbOffset: insetThumbOffsetRef.current,
			thumbCenterOffset: pressedThumbCenterOffsetRef.current ?? 0,
			min,
			max,
			step
		});
		if (!range) return {
			value: next,
			thumbIndex: 0,
			didSwap: false
		};
		const thumbIndex = pressedThumbIndexRef.current;
		if (thumbIndex < 0) return null;
		const result = resolveThumbCollision({
			behavior: thumbCollisionBehavior,
			values,
			currentValues: latestValuesRef.current,
			initialValues: pressedValuesRef.current,
			pressedIndex: thumbIndex,
			nextValue: next,
			min,
			max,
			step,
			minStepsBetweenValues
		});
		if (thumbCollisionBehavior === "swap" && result.didSwap) updatePressedThumb(result.thumbIndex);
		else pressedThumbIndexRef.current = result.thumbIndex;
		return result;
	});
	const startPressing = useStableCallback((x, y) => {
		pressedValuesRef.current = range ? values.slice() : null;
		latestValuesRef.current = values;
		const pressed = pressedThumbIndexRef.current;
		let closest = pressed;
		if (pressed > -1 && pressed < values.length) {
			if (values[pressed] === max) {
				let candidate = pressed;
				while (candidate > 0 && values[candidate - 1] === max) candidate -= 1;
				closest = candidate;
			}
		} else {
			const centres = thumbs.getElements().map((thumb) => vertical ? midpoint(thumb).y : midpoint(thumb).x);
			closest = nearestThumbIndex(vertical ? y : x, centres);
		}
		if (closest > -1 && closest !== pressed) updatePressedThumb(closest);
		if (inset) {
			const thumb = thumbs.getElements()[closest];
			if (thumb) insetThumbOffsetRef.current = thumb.getBoundingClientRect()[vertical ? "height" : "width"] / 2;
		}
	});
	const focusThumb = useStableCallback((index) => {
		(thumbs.getElements()[index]?.querySelector("input[type=\"range\"]"))?.focus({
			preventScroll: true,
			focusVisible: false
		});
	});
	const stopListening = useStableCallback(() => {
		const doc = ownerDocument(controlRef.current);
		doc.removeEventListener("pointermove", handleMove);
		doc.removeEventListener("pointerup", handleEnd);
		doc.removeEventListener("pointercancel", handleCancel);
		controlRef.current?.removeEventListener("lostpointercapture", handleCancel);
		pressedValuesRef.current = null;
	});
	const handleMove = useStableCallback((event) => {
		moveCountRef.current += 1;
		if (event.buttons === 0) {
			handleEnd(event);
			return;
		}
		const finger = fingerState(event.clientX, event.clientY);
		if (!finger) return;
		if (!hasMinimumDistance(finger.value, step, minStepsBetweenValues)) return;
		if (!dragging && moveCountRef.current > INTENTIONAL_DRAG_MOVES) setDragging(true);
		setValue(finger.value, createChangeEventDetails("drag", event, void 0, { activeThumbIndex: finger.thumbIndex }));
		latestValuesRef.current = Array.isArray(finger.value) ? finger.value : [finger.value];
		if (finger.didSwap) focusThumb(finger.thumbIndex);
	});
	const valueBeforePressRef = React.useRef(null);
	const finishDrag = useStableCallback((event, committed) => {
		setActive(-1);
		setDragging(false);
		pressedInputRef.current = null;
		pressedThumbCenterOffsetRef.current = null;
		if (committed !== null) onValueCommitted(committed, createGenericEventDetails(lastChangeReasonRef.current, event));
		const control = controlRef.current;
		if (control?.hasPointerCapture?.(event.pointerId)) control.releasePointerCapture(event.pointerId);
		pressedThumbIndexRef.current = -1;
		pressedValuesRef.current = null;
		stopListening();
	});
	const handleEnd = useStableCallback((event) => {
		const finger = fingerState(event.clientX, event.clientY);
		finishDrag(event, finger ? lastChangedValueRef.current ?? finger.value : null);
	});
	const handleCancel = useStableCallback((event) => {
		const changed = lastChangedValueRef.current !== valueBeforePressRef.current;
		finishDrag(event, changed ? lastChangedValueRef.current : null);
	});
	React.useEffect(() => () => {
		cancelAnimationFrame(focusFrameRef.current);
		stopListening();
	}, [stopListening]);
	React.useEffect(() => {
		if (disabled) stopListening();
	}, [disabled, stopListening]);
	const onPointerDown = useStableCallback((event) => {
		const control = controlRef.current;
		if (!control || disabled || event.defaultPrevented || !(event.target instanceof Element) || event.button !== 0) return;
		startPressing(event.clientX, event.clientY);
		const finger = fingerState(event.clientX, event.clientY);
		if (!finger) return;
		valueBeforePressRef.current = lastChangedValueRef.current;
		const focused = ownerDocument(control).activeElement;
		if (Boolean(focused && thumbs.getElements()[finger.thumbIndex]?.contains(focused))) event.preventDefault();
		else {
			cancelAnimationFrame(focusFrameRef.current);
			focusFrameRef.current = requestAnimationFrame(() => focusThumb(finger.thumbIndex));
		}
		setDragging(true);
		if (pressedThumbCenterOffsetRef.current == null) {
			setValue(finger.value, createChangeEventDetails("track-press", event.nativeEvent, void 0, { activeThumbIndex: finger.thumbIndex }));
			latestValuesRef.current = Array.isArray(finger.value) ? finger.value : [finger.value];
			if (finger.didSwap) focusThumb(finger.thumbIndex);
		}
		if (event.nativeEvent.pointerId) control.setPointerCapture?.(event.nativeEvent.pointerId);
		moveCountRef.current = 0;
		const doc = ownerDocument(control);
		doc.addEventListener("pointermove", handleMove, { passive: true });
		doc.addEventListener("pointerup", handleEnd, { once: true });
		doc.addEventListener("pointercancel", handleCancel, { once: true });
		control.addEventListener("lostpointercapture", handleCancel);
	});
	return useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: [forwardedRef, setControl],
		props: [{ onPointerDown }, elementProps],
		stateAttributesMapping: sliderAttributes
	});
});
if (process.env.NODE_ENV !== "production") SliderControl.displayName = "SliderControl";
/** The rail the indicator and thumbs are laid along. */
const SliderTrack = /* @__PURE__ */ React.forwardRef(function SliderTrack(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const { state } = useSliderRootContext();
	return useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: forwardedRef,
		props: [{ style: { position: "relative" } }, elementProps],
		stateAttributesMapping: sliderAttributes
	});
});
if (process.env.NODE_ENV !== "production") SliderTrack.displayName = "SliderTrack";
function insetIndicatorStyle(vertical, range, start, end) {
	const startEdge = vertical ? "bottom" : "insetInlineStart";
	const mainSide = vertical ? "height" : "width";
	const style = {
		visibility: start === void 0 || range && end === void 0 ? "hidden" : void 0,
		position: vertical ? "absolute" : "relative",
		[vertical ? "width" : "height"]: "inherit",
		"--start-position": `${start ?? 0}%`
	};
	if (!range) {
		style[startEdge] = 0;
		style[mainSide] = "var(--start-position)";
		return style;
	}
	style["--relative-size"] = `${(end ?? 0) - (start ?? 0)}%`;
	style[startEdge] = "var(--start-position)";
	style[mainSide] = "var(--relative-size)";
	return style;
}
function centredIndicatorStyle(vertical, range, start, end) {
	const startEdge = vertical ? "bottom" : "insetInlineStart";
	const mainSide = vertical ? "height" : "width";
	const style = {
		position: vertical ? "absolute" : "relative",
		[vertical ? "width" : "height"]: "inherit"
	};
	if (!range) {
		style[startEdge] = 0;
		style[mainSide] = `${start}%`;
		return style;
	}
	style[startEdge] = `${start}%`;
	style[mainSide] = `${end - start}%`;
	return style;
}
/** The filled part of the track: from the start to the thumb, or between the two thumbs of a range. */
const SliderIndicator = /* @__PURE__ */ React.forwardRef(function SliderIndicator(componentProps, forwardedRef) {
	const { render, className, style: styleProp, ...elementProps } = componentProps;
	const { indicatorPosition, inset, max, min, orientation, state, values } = useSliderRootContext();
	const vertical = orientation === "vertical";
	const range = values.length > 1;
	const centred = () => centredIndicatorStyle(vertical, range, valueToPercent(values[0] ?? min, min, max), valueToPercent(values[values.length - 1] ?? min, min, max));
	const measured = inset && indicatorPosition[0] !== void 0 && (!range || indicatorPosition[1] !== void 0);
	const style = inset && measured ? insetIndicatorStyle(vertical, range, indicatorPosition[0], indicatorPosition[1]) : centred();
	return useRenderElement("div", {
		render,
		className,
		style: styleProp
	}, {
		state,
		ref: forwardedRef,
		props: [{ style }, elementProps],
		stateAttributesMapping: sliderAttributes
	});
});
if (process.env.NODE_ENV !== "production") SliderIndicator.displayName = "SliderIndicator";
/** One handle. Renders a native range input inside itself, which is the focus target and the form field. */
const SliderThumb = /* @__PURE__ */ React.forwardRef(function SliderThumb(componentProps, forwardedRef) {
	const { render, children: childrenProp, className, "aria-describedby": ariaDescribedByProp, "aria-label": ariaLabelProp, "aria-labelledby": ariaLabelledByProp, disabled: disabledProp = false, getAriaLabel: getAriaLabelProp, getAriaValueText: getAriaValueTextProp, id: idProp, index: indexProp, inputRef: inputRefProp, onBlur: onBlurProp, onFocus: onFocusProp, onKeyDown: onKeyDownProp, tabIndex: tabIndexProp, style, ...elementProps } = componentProps;
	const { active: activeIndex, lastUsedThumbIndex, controlRef, disabled: contextDisabled, format, handleInputChange, inset, labelId, largeStep, locale, max, min, minStepsBetweenValues, form, name, orientation, pressedInputRef, pressedThumbCenterOffsetRef, pressedThumbIndexRef, setActive, setIndicatorPosition, setThumbInputId, state, step, thumbs, values: sliderValues } = useSliderRootContext();
	const direction = useDirection();
	const { setTouched, setFocused, validationMode, validation } = useFieldRootContext();
	const id = useId$1(idProp);
	const defaultInputId = useId$1();
	const labelableId = useLabelableId() ?? void 0;
	const disabled = disabledProp || contextDisabled;
	const range = sliderValues.length > 1;
	const vertical = orientation === "vertical";
	const rtl = direction === "rtl";
	const thumbRef = React.useRef(null);
	const inputRef = React.useRef(null);
	const restoringFocusVisibleRef = React.useRef(false);
	const { ref: registryRef, index: registryIndex } = useRegisteredItem(thumbs);
	const inputId = range ? defaultInputId : labelableId ?? defaultInputId;
	const index = !range ? 0 : indexProp ?? Math.max(registryIndex, 0);
	const last = index === sliderValues.length - 1;
	const thumbValue = sliderValues[index];
	const percent = valueToPercent(thumbValue ?? min, min, max);
	const [positionPercent, setPositionPercent] = React.useState();
	const safeLastUsed = lastUsedThumbIndex >= 0 && lastUsedThumbIndex < sliderValues.length ? lastUsedThumbIndex : -1;
	useIsoLayoutEffect(() => {
		setThumbInputId(index, inputId);
		return () => setThumbInputId(index, void 0);
	}, [
		index,
		inputId,
		setThumbInputId
	]);
	const measureInsetPosition = useStableCallback(() => {
		const control = controlRef.current;
		const thumb = thumbRef.current;
		if (!control || !thumb) return;
		const thumbRect = thumb.getBoundingClientRect();
		const controlRect = control.getBoundingClientRect();
		const side = vertical ? "height" : "width";
		const travel = controlRect[side] - thumbRect[side];
		const next = (thumbRect[side] / 2 + travel * percent / 100) / controlRect[side] * 100;
		const position = Number.isFinite(next) ? next : void 0;
		setPositionPercent(position);
		if (index === 0) setIndicatorPosition((previous) => [position, previous[1]]);
		else if (last) setIndicatorPosition((previous) => [previous[0], position]);
	});
	useIsoLayoutEffect(() => {
		if (inset) measureInsetPosition();
	}, [
		inset,
		percent,
		measureInsetPosition
	]);
	useIsoLayoutEffect(() => {
		if (!inset || typeof ResizeObserver !== "function") return void 0;
		const control = controlRef.current;
		const thumb = thumbRef.current;
		if (!control || !thumb) return void 0;
		const observer = new ResizeObserver(measureInsetPosition);
		observer.observe(control);
		observer.observe(thumb);
		return () => observer.disconnect();
	}, [
		controlRef,
		inset,
		measureInsetPosition
	]);
	const thumbStyle = (() => {
		const startEdge = vertical ? "bottom" : "insetInlineStart";
		const crossOffset = vertical ? "left" : "top";
		let zIndex;
		if (range) {
			if (activeIndex === index) zIndex = 2;
			else if (safeLastUsed === index) zIndex = 1;
		} else if (activeIndex === index) zIndex = 1;
		const crossTranslate = `${(vertical || !rtl ? -1 : 1) * 50}%`;
		if (!inset) {
			if (!Number.isFinite(percent)) return visuallyHidden;
			return {
				position: "absolute",
				[startEdge]: `${percent}%`,
				[crossOffset]: "50%",
				translate: `${crossTranslate} ${(vertical ? 1 : -1) * 50}%`,
				zIndex
			};
		}
		if (positionPercent === void 0) {
			if (!Number.isFinite(percent)) return visuallyHidden;
			const along = vertical ? `${percent}%` : `${(rtl ? 1 : -1) * percent}%`;
			return {
				position: "absolute",
				[startEdge]: `${percent}%`,
				[crossOffset]: "50%",
				translate: vertical ? `${crossTranslate} ${along}` : `${along} -50%`,
				zIndex
			};
		}
		return {
			["--position"]: `${positionPercent}%`,
			position: "absolute",
			[startEdge]: "var(--position)",
			[crossOffset]: "50%",
			translate: `${crossTranslate} ${(vertical ? 1 : -1) * 50}%`,
			zIndex
		};
	})();
	const ariaLabel = typeof getAriaLabelProp === "function" ? getAriaLabelProp(index) : ariaLabelProp;
	const valueText = typeof getAriaValueTextProp === "function" ? getAriaValueTextProp(formatNumber(thumbValue ?? min, locale, format), thumbValue ?? min, index) : defaultValueText(sliderValues, index, locale, format);
	const onKeyDown = (event) => {
		onKeyDownProp?.(event);
		if (event.defaultPrevented || !isSliderKey(event.key)) return;
		event.stopPropagation();
		const next = sliderKeyValue({
			key: event.key,
			shiftKey: event.shiftKey,
			values: sliderValues,
			index,
			min,
			max,
			step,
			largeStep,
			minStepsBetweenValues,
			rtl
		});
		if (next === null) return;
		const input = event.currentTarget;
		if (!matchesFocusVisible(input)) {
			restoringFocusVisibleRef.current = true;
			input.blur();
			input.focus({
				preventScroll: true,
				focusVisible: true
			});
		}
		handleInputChange(next, index, event);
		event.preventDefault();
	};
	const inputProps = {
		"aria-label": ariaLabel,
		"aria-labelledby": ariaLabelledByProp ?? (ariaLabel == null ? labelId : void 0),
		...ariaDescribedByProp !== void 0 ? { "aria-describedby": ariaDescribedByProp } : {},
		"aria-orientation": orientation,
		"aria-valuenow": thumbValue,
		"aria-valuetext": valueText,
		disabled,
		form,
		id: inputId,
		max,
		min,
		name,
		onChange(event) {
			handleInputChange(event.currentTarget.valueAsNumber, index, event);
		},
		onFocus(event) {
			const restoring = restoringFocusVisibleRef.current;
			restoringFocusVisibleRef.current = false;
			setActive(index);
			setFocused(true);
			onFocusProp?.(event);
			if (restoring) event.stopPropagation();
		},
		onBlur(event) {
			if (restoringFocusVisibleRef.current) {
				event.stopPropagation();
				return;
			}
			if (!thumbRef.current) return;
			setActive(-1);
			setTouched(true);
			setFocused(false);
			if (validationMode === "onBlur") validation.commit(sliderValueFor(thumbValue ?? min, index, min, max, range, sliderValues));
			onBlurProp?.(event);
		},
		onKeyDown,
		step,
		style: {
			...visuallyHidden,
			width: "100%",
			height: "100%",
			writingMode: vertical ? rtl ? "vertical-rl" : "vertical-lr" : void 0
		},
		tabIndex: tabIndexProp ?? void 0,
		type: "range",
		value: thumbValue ?? ""
	};
	const inputRefs = React.useCallback((node) => {
		inputRef.current = node;
		validation.inputRef.current = node;
		if (typeof inputRefProp === "function") inputRefProp(node);
		else if (inputRefProp) inputRefProp.current = node;
	}, [inputRefProp, validation.inputRef]);
	return useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: [
			forwardedRef,
			registryRef,
			thumbRef
		],
		props: [{
			"data-index": index,
			children: /* @__PURE__ */ jsxs(Fragment$1, { children: [childrenProp, /* @__PURE__ */ jsx("input", {
				ref: inputRefs,
				...validation.getValidationProps(inputProps),
				suppressHydrationWarning: true
			})] }),
			id,
			onPointerDown(event) {
				pressedThumbIndexRef.current = index;
				if (thumbRef.current) {
					const centre = midpoint(thumbRef.current);
					pressedThumbCenterOffsetRef.current = vertical ? event.clientY - centre.y : event.clientX - centre.x;
				}
				if (inputRef.current && pressedInputRef.current !== inputRef.current) pressedInputRef.current = inputRef.current;
			},
			style: thumbStyle
		}, elementProps],
		stateAttributesMapping: sliderAttributes
	});
});
if (process.env.NODE_ENV !== "production") SliderThumb.displayName = "SliderThumb";
/** The current value as text, in an `<output>` tied to the thumbs' inputs. Not announced while dragging (`aria-live="off"`). */
const SliderValue = /* @__PURE__ */ React.forwardRef(function SliderValue(componentProps, forwardedRef) {
	const { "aria-live": ariaLive = "off", render, className, children, style, ...elementProps } = componentProps;
	const { thumbInputIds, state, values, format, locale } = useSliderRootContext();
	const htmlFor = thumbInputIds.filter(Boolean).join(" ") || void 0;
	const formatted = values.map((value) => formatNumber(value, locale, format));
	const display = typeof children === "function" ? children(formatted, values) : formatted.map((text, i) => text || values[i]).join(" – ");
	return useRenderElement("output", {
		render,
		className,
		style
	}, {
		state,
		ref: forwardedRef,
		props: [{
			"aria-live": ariaLive,
			children: display,
			htmlFor
		}, elementProps],
		stateAttributesMapping: sliderAttributes
	});
});
if (process.env.NODE_ENV !== "production") SliderValue.displayName = "SliderValue";
/** A visible name for the slider: labels the group and focuses the thumb when pressed (one thumb). */
const SliderLabel = /* @__PURE__ */ React.forwardRef(function SliderLabel(componentProps, forwardedRef) {
	const { render, className, style, ...rest } = componentProps;
	const elementProps = { ...rest };
	delete elementProps.id;
	const { state, setLabelId, controlRef, rootLabelId } = useSliderRootContext();
	const focusControl = (event, controlId) => {
		if (controlId) {
			const element = event.currentTarget.ownerDocument.getElementById(controlId);
			if (element instanceof HTMLElement) {
				element.focus({ focusVisible: true });
				return;
			}
		}
		const inputs = controlRef.current?.querySelectorAll("input[type=\"range\"]");
		if (inputs?.length === 1) inputs[0]?.focus();
	};
	const labelProps = useLabel({
		id: rootLabelId,
		setLabelId,
		focusControl
	});
	return useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: forwardedRef,
		props: [labelProps, elementProps],
		stateAttributesMapping: sliderAttributes
	});
});
if (process.env.NODE_ENV !== "production") SliderLabel.displayName = "SliderLabel";
//#endregion
export { SliderControl, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue };
