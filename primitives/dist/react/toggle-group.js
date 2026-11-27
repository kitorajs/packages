"use client";
import { toggleValue } from "../core/toggle.js";
import { useToolbarRootContext } from "./toolbar/context.js";
import { useRenderElement } from "./useRenderElement.js";
import { useControlled } from "./useControlled.js";
import { useRovingGroup } from "./rovingGroup.js";
import { ToggleGroupContext } from "./toggleGroupContext.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/toggle-group.tsx
/** Roles on which `aria-orientation` is allowed (WAI-ARIA 1.2); on any other role the attribute is invalid. */
const ORIENTED_ROLES = /* @__PURE__ */ new Set([
	"toolbar",
	"radiogroup",
	"listbox",
	"menu",
	"menubar",
	"tablist",
	"tree",
	"scrollbar",
	"separator",
	"slider"
]);
/** Provides a shared state to a series of toggle buttons. Renders a `<div>`. */
function ToggleGroup(props) {
	const { defaultValue, disabled: disabledProp = false, disallowEmptySelection = false, loopFocus = true, onValueChange, orientation = "horizontal", multiple = false, value: valueProp, render, className, style, ref, ...elementProps } = props;
	const toolbar = useToolbarRootContext(true);
	const disabled = (toolbar?.disabled ?? false) || disabledProp;
	const [groupValue, setValueState] = useControlled({
		controlled: valueProp,
		default: defaultValue ?? [],
		name: "ToggleGroup",
		state: "value"
	});
	const { rootProps, group } = useRovingGroup({
		orientation,
		loop: loopFocus,
		homeEnd: true
	});
	const valueRef = React.useRef(groupValue);
	valueRef.current = groupValue;
	const onValueChangeRef = React.useRef(onValueChange);
	onValueChangeRef.current = onValueChange;
	const setGroupValue = React.useCallback((item, pressed, details) => {
		const next = toggleValue(valueRef.current, item, pressed, multiple);
		if (disallowEmptySelection && next.length === 0) {
			details.cancel();
			return;
		}
		onValueChangeRef.current?.(next, details);
		if (details.isCanceled) return;
		setValueState(next);
	}, [
		multiple,
		disallowEmptySelection,
		setValueState
	]);
	const context = React.useMemo(() => ({
		disabled,
		orientation,
		value: groupValue,
		setGroupValue,
		roving: toolbar ? toolbar.roving : group
	}), [
		disabled,
		orientation,
		groupValue,
		setGroupValue,
		group,
		toolbar
	]);
	const state = {
		disabled,
		multiple,
		orientation
	};
	const role = elementProps.role ?? "group";
	const ours = toolbar ? { role: "group" } : {
		role: "group",
		onKeyDown: rootProps.onKeyDown
	};
	if (ORIENTED_ROLES.has(role)) ours["aria-orientation"] = orientation;
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		ref,
		state,
		props: [ours, elementProps]
	});
	return /* @__PURE__ */ jsx(ToggleGroupContext.Provider, {
		value: context,
		children: element
	});
}
//#endregion
export { ToggleGroup };
