"use client";
import { isItemPressed, nextPressed } from "../core/toggle.js";
import { useRenderElement } from "./useRenderElement.js";
import { useId as useId$1 } from "./useId.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { useButton } from "./useButton.js";
import { useControlled } from "./useControlled.js";
import { useRovingClaim, useRovingItem } from "./rovingGroup.js";
import { useToggleGroupContext } from "./toggleGroupContext.js";
import "react";
//#region src/react/toggle.tsx
/** A two-state button that can be on or off. Renders a `<button>`. */
function Toggle(props) {
	const { className, defaultPressed = false, disabled: disabledProp = false, form: _form, onPressedChange, pressed: pressedProp, render, type: _type, value: valueProp, nativeButton = true, style, ref, ...elementProps } = props;
	const generatedValue = useId$1();
	const value = valueProp || generatedValue;
	const group = useToggleGroupContext();
	const disabled = disabledProp || (group?.disabled ?? false);
	const [pressed, setPressedState] = useControlled({
		controlled: group ? isItemPressed(group.value, value) : pressedProp,
		default: defaultPressed,
		name: "Toggle",
		state: "pressed"
	});
	const claimed = useRovingClaim();
	const item = useRovingItem(claimed ? void 0 : group?.roving, { disabled });
	const state = {
		disabled,
		pressed
	};
	const onClick = (event) => {
		const next = nextPressed(pressed);
		const details = createChangeEventDetails("none", event.nativeEvent, event.currentTarget);
		if (group) group.setGroupValue(value, next, details);
		onPressedChange?.(next, details);
		if (details.isCanceled) return;
		setPressedState(next);
	};
	const ours = {
		"aria-pressed": pressed,
		onClick
	};
	if (group && !claimed) {
		ours.tabIndex = item.tabIndex;
		ours.onFocus = item.onFocus;
	}
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton,
		composite: group !== void 0
	});
	return useRenderElement("button", {
		render,
		className,
		style
	}, {
		ref: [
			ref,
			group && !claimed ? item.ref : null,
			buttonRef
		],
		state,
		props: [
			ours,
			elementProps,
			((external) => getButtonProps(external))
		]
	});
}
//#endregion
export { Toggle };
