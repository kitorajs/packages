"use client";
import { isInsideField, useFieldRootContext } from "./field/context.js";
import { useLabelableContext, useLabelableId } from "./field/labelable.js";
import { useRegisterFieldControl } from "./field/register-control.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx } from "react/jsx-runtime";
//#region src/react/form-inputs.tsx
/** The hidden inputs that post a kit control's value with a form. Renders nothing without a `name`. */
function HiddenInputs({ name, value, form, disabled }) {
	if (!name) return null;
	if (Array.isArray(value)) return /* @__PURE__ */ jsx(Fragment$1, { children: value.map((item, index) => /* @__PURE__ */ jsx("input", {
		type: "hidden",
		name,
		value: item,
		form,
		disabled
	}, `${index}:${item}`)) });
	return /* @__PURE__ */ jsx("input", {
		type: "hidden",
		name,
		value: value ?? "",
		form,
		disabled
	});
}
/** Invisible and out of the way, but still a form control the browser validates (and can focus). Absolute in its container. */
const PROXY_STYLE = {
	position: "absolute",
	width: 1,
	height: 1,
	opacity: 0,
	pointerEvents: "none"
};
/**
* `required` for a control that is not a native input: an invisible required text input whose value says whether the
* control is filled. A plain form's submit is refused while it is empty, and the browser's `invalid` event moves focus
* to the control (`focusTarget`) instead of the invisible proxy: the event is cancelled, so the browser neither focuses
* the proxy nor anchors its message to it (an enclosing `Field`'s error says what is missing).
*
* Inside a primitives (or ui) `Field` it also is the Field's validation input, required or not, as the hidden input of a
* Checkbox or a Select is: the Field reads its validity (`valueMissing` while required and empty, else valid), so a
* `Form` submits a kit control's Field and refuses an empty required one. Outside a Field it renders only while required.
*/
function RequiredProxy({ required, filled, focusTarget, form, disabled, "data-slot": slot }) {
	const field = useFieldRootContext();
	const inField = isInsideField(field);
	const inputRef = field.validation.inputRef;
	const ref = React.useCallback((element) => {
		if (inField) inputRef.current = element;
	}, [inField, inputRef]);
	if (!inField && (!required || disabled)) return null;
	return /* @__PURE__ */ jsx("input", {
		ref,
		type: "text",
		required: Boolean(required) && !disabled,
		disabled,
		"aria-hidden": true,
		tabIndex: -1,
		form,
		value: filled ? "filled" : "",
		onChange: () => {},
		onInvalid: (event) => {
			const target = focusTarget?.(event.currentTarget);
			if (!target) return;
			event.preventDefault();
			target.focus();
		},
		"data-slot": slot,
		style: PROXY_STYLE
	});
}
/**
* A kit control's part in an enclosing `Field`: its id is the one the Field's label points at, the Field's
* description and error describe it, the Field's `disabled`, `invalid` and `name` reach it, and it is registered with the
* Field and the `Form` (`useRegisterFieldControl`) so a `Form` reads its value and focuses it on a refused submit. Pair it
* with `HiddenInputs` (posting) and `RequiredProxy` (`required`, and the Field's validation input). Outside a Field it
* hands back the control's own props unchanged.
*/
function useFieldControl(params) {
	const { id: idProp, value, name, disabled, invalid, focusTarget, ignoreField = false } = params;
	const field = useFieldRootContext();
	const inField = isInsideField(field) && !ignoreField;
	const labelable = useLabelableContext();
	const id = useLabelableId({ id: idProp }) ?? void 0;
	const latest = React.useRef({
		id,
		focusTarget
	});
	latest.current = {
		id,
		focusTarget
	};
	const controlRef = React.useMemo(() => ({
		get current() {
			const { id: currentId, focusTarget: target } = latest.current;
			if (target) return target() ?? null;
			return currentId && typeof document !== "undefined" ? document.getElementById(currentId) : null;
		},
		set current(_element) {}
	}), []);
	useRegisterFieldControl(controlRef, {
		id,
		value,
		enabled: inField
	});
	const describedBy = inField ? labelable.getDescriptionProps()["aria-describedby"] : void 0;
	return {
		inField,
		id,
		labelId: inField ? labelable.labelId : void 0,
		describedBy: describedBy || void 0,
		name: (inField ? field.name : void 0) ?? name,
		disabled: Boolean(disabled) || inField && Boolean(field.disabled),
		invalid: Boolean(invalid) || inField && (Boolean(field.invalid) || field.state.valid === false)
	};
}
//#endregion
export { HiddenInputs, RequiredProxy, useFieldControl };
