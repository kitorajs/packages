"use client";
import { clampRating, ratingCheckedIndex, ratingFromPointer, ratingItemFill, ratingKeyValue } from "../core/rating.js";
import { useRenderElement } from "./useRenderElement.js";
import { useDirection } from "./direction.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { useControlled } from "./useControlled.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/rating.tsx
/** The default accessible name of the item standing for `value`: "1 star", "2.5 stars". English; pass `getItemLabel` to translate. */
function defaultRatingItemLabel(value) {
	return `${value} ${value === 1 ? "star" : "stars"}`;
}
const RatingContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") RatingContext.displayName = "RatingContext";
function useRatingContext() {
	const context = React.useContext(RatingContext);
	if (!context) throw new Error("kitora: <Rating.Item> must be inside <Rating.Root>.");
	return context;
}
/** A row of items that chooses a value from 0 to `max`. Renders a `<div role="radiogroup">`. */
function RatingRoot(props) {
	const { render, className, style, value: valueProp, defaultValue = 0, onValueChange, max: maxProp = 5, allowHalf = false, clearable = false, readOnly = false, disabled = false, name, form, getItemLabel = defaultRatingItemLabel, children, ref, ...elementProps } = props;
	const max = Math.max(0, Math.floor(maxProp));
	const options = {
		max,
		allowHalf
	};
	const [rawValue, setValueState] = useControlled({
		controlled: valueProp,
		default: defaultValue,
		name: "Rating",
		state: "value"
	});
	const value = clampRating(rawValue ?? 0, options);
	const [previewValue, setPreviewValue] = React.useState(null);
	const hovering = previewValue !== null && !readOnly && !disabled;
	const items = React.useRef(/* @__PURE__ */ new Map());
	const onValueChangeRef = React.useRef(onValueChange);
	onValueChangeRef.current = onValueChange;
	const choose = React.useCallback((next, reason, event, trigger) => {
		const details = createChangeEventDetails(reason, event, trigger);
		onValueChangeRef.current?.(next, details);
		if (details.isCanceled) return false;
		setValueState(next);
		return true;
	}, [setValueState]);
	const registerItem = React.useCallback((index, element) => {
		if (element) items.current.set(index, element);
		else items.current.delete(index);
	}, []);
	const focusItem = React.useCallback((index) => {
		items.current.get(index)?.focus();
	}, []);
	const context = {
		max,
		allowHalf,
		value,
		shownValue: hovering && previewValue !== null ? previewValue : value,
		hovering,
		disabled,
		readOnly,
		clearable,
		getItemLabel,
		choose,
		preview: setPreviewValue,
		registerItem,
		focusItem
	};
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		ref,
		state: {
			value,
			disabled,
			readOnly,
			hovering
		},
		stateAttributesMapping: { value: () => null },
		props: [elementProps, {
			role: "radiogroup",
			"aria-readonly": readOnly || void 0,
			"aria-disabled": disabled || void 0,
			onPointerLeave: () => setPreviewValue(null),
			children: /* @__PURE__ */ jsxs(Fragment$1, { children: [children, name !== void 0 ? /* @__PURE__ */ jsx("input", {
				type: "hidden",
				name,
				form,
				value: String(value),
				disabled
			}) : null] })
		}]
	});
	return /* @__PURE__ */ jsx(RatingContext.Provider, {
		value: context,
		children: element
	});
}
/** One item (star) of a rating: a radio standing for the value `index`. Renders a `<span role="radio">`. */
function RatingItem(props) {
	const { render, className, style, index, ref, ...elementProps } = props;
	const context = useRatingContext();
	const direction = useDirection();
	const { value, shownValue, hovering, disabled, readOnly, clearable, max, allowHalf } = context;
	const options = {
		max,
		allowHalf
	};
	const checkedIndex = ratingCheckedIndex(value);
	const checked = checkedIndex === index;
	const tabStop = (checkedIndex === 0 ? 1 : checkedIndex) === index;
	const interactive = !disabled && !readOnly;
	const itemValue = checked ? value : index;
	const fill = ratingItemFill(index, shownValue);
	const state = {
		index,
		checked,
		fill,
		highlighted: hovering && fill !== "empty",
		disabled,
		readOnly
	};
	const { registerItem } = context;
	const registerRef = React.useCallback((element) => registerItem(index, element), [registerItem, index]);
	const pointerValue = (event) => {
		const rect = event.currentTarget.getBoundingClientRect();
		const fraction = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 1;
		return ratingFromPointer(index, fraction, options, direction);
	};
	const ours = {
		role: "radio",
		"aria-checked": checked,
		"aria-label": context.getItemLabel(itemValue),
		"aria-disabled": disabled || void 0,
		tabIndex: disabled ? -1 : tabStop ? 0 : -1,
		onPointerMove: (event) => {
			if (interactive) context.preview(pointerValue(event));
		},
		onClick: (event) => {
			if (!interactive) return;
			const next = event.detail > 0 && (event.clientX !== 0 || event.clientY !== 0) ? pointerValue(event) : clampRating(index, options);
			context.choose(clearable && next === value ? 0 : next, "item-press", event.nativeEvent, event.currentTarget);
		},
		onKeyDown: (event) => {
			if (event.key === " " || event.key === "Spacebar") {
				event.preventDefault();
				if (interactive && !checked) context.choose(clampRating(index, options), "item-press", event.nativeEvent, event.currentTarget);
				return;
			}
			const next = ratingKeyValue(event.key, value, options, direction);
			if (next === null) return;
			event.preventDefault();
			if (!interactive || next === value) return;
			if (context.choose(next, "keyboard", event.nativeEvent, event.currentTarget)) context.focusItem(ratingCheckedIndex(next));
		}
	};
	return useRenderElement("span", {
		render,
		className,
		style
	}, {
		ref: [ref, registerRef],
		state,
		props: [ours, elementProps]
	});
}
//#endregion
export { RatingItem, RatingRoot, defaultRatingItemLabel };
