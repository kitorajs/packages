"use client";
import { numberFieldModelOptions, useNumberFieldContextState } from "../react/use-number-field.js";
import { usePickersMessages } from "./messages.js";
import { FIELD_SHELL } from "./parts.js";
import { createContext, useContext } from "react";
import { cn } from "@kitora/ui/utils";
import { MinusIcon, PlusIcon } from "lucide-react";
import { jsx } from "react/jsx-runtime";
import { NumberField, NumberFieldControl, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, renderWithFieldHandlersFirst } from "@kitora/ui/number-field";
//#region src/ui/number-input.tsx
const ROOT_CLASS = "inline-flex flex-col gap-1 text-[13px]";
const GROUP_CLASS = /* @__PURE__ */ cn(FIELD_SHELL, "w-40 pe-0.5 dark:bg-card");
const INPUT_CLASS = "h-full min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 text-[13px] tabular-nums shadow-none focus-visible:ring-0 md:text-[13px] dark:bg-transparent";
const STEPPER_CLASS = "size-5 rounded text-muted-foreground";
const NumberInputContext = /* @__PURE__ */ createContext(null);
/** The state and ids from the nearest `NumberInput.Root`; throws outside one so a misplaced part fails loudly. */
function useNumberInputContext() {
	const ctx = useContext(NumberInputContext);
	const { inputId, ...field } = useNumberFieldContextState();
	if (!ctx) throw new Error("NumberInput parts must sit inside <NumberInput.Root>");
	return {
		...ctx,
		field,
		inputId
	};
}
/** Owns the number state (the primitives' NumberField, see file header) and provides it to the parts. */
function NumberInputRoot({ id, name, className, classNames = {}, children, "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...options }) {
	const { onValueChange, ...model } = numberFieldModelOptions(options);
	return /* @__PURE__ */ jsx(NumberInputContext.Provider, {
		value: {
			classNames,
			labelProps: {
				"aria-label": ariaLabel,
				"aria-labelledby": labelledBy,
				"aria-describedby": describedBy
			}
		},
		children: /* @__PURE__ */ jsx(NumberField, {
			id,
			name,
			...model,
			onValueChange,
			className: cn(ROOT_CLASS, classNames.root, className),
			children
		})
	});
}
/** The bordered shell around the input and the steppers. */
function NumberInputGroup({ className, children }) {
	const ctx = useContext(NumberInputContext);
	if (!ctx) throw new Error("NumberInput parts must sit inside <NumberInput.Root>");
	return /* @__PURE__ */ jsx(NumberFieldGroup, {
		className: cn(GROUP_CLASS, ctx.classNames.group, className),
		children
	});
}
/**
* The spinbutton input. Extra handlers (`onChange`, `onKeyDown`, `onBlur`) run
* after the field's own, so a host sees the committed value; a `ref` is merged
* with the field's own; `autoComplete` defaults to "off".
*/
function NumberInputInput({ className, onChange, onKeyDown, onBlur, ...rest }) {
	const ctx = useContext(NumberInputContext);
	if (!ctx) throw new Error("NumberInput parts must sit inside <NumberInput.Root>");
	return /* @__PURE__ */ jsx(NumberFieldInput, {
		...ctx.labelProps,
		...rest,
		render: renderWithFieldHandlersFirst({
			onChange,
			onKeyDown,
			onBlur
		}),
		className: cn(INPUT_CLASS, ctx.classNames.input, className)
	});
}
/** Steps up. */
function NumberInputIncrement({ className, children, "aria-label": ariaLabel }) {
	const ctx = useContext(NumberInputContext);
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(NumberFieldIncrement, {
		"aria-label": ariaLabel ?? msg.increase,
		className: cn(STEPPER_CLASS, ctx?.classNames.increment, className),
		children: children ?? /* @__PURE__ */ jsx(PlusIcon, {
			size: 14,
			className: "size-3"
		})
	});
}
/** Steps down. */
function NumberInputDecrement({ className, children, "aria-label": ariaLabel }) {
	const ctx = useContext(NumberInputContext);
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(NumberFieldDecrement, {
		"aria-label": ariaLabel ?? msg.decrease,
		className: cn(STEPPER_CLASS, ctx?.classNames.decrement, className),
		children: children ?? /* @__PURE__ */ jsx(MinusIcon, {
			size: 14,
			className: "size-3"
		})
	});
}
/** The ready-made number field: ui's `NumberFieldControl` preset in this kit's look, with its catalog's stepper names. */
function NumberInputPreset({ placeholder, steppers = true, inputProps, classNames = {}, className, ...root }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(NumberFieldControl, {
		...root,
		placeholder,
		steppers,
		inputProps,
		className,
		labels: {
			increase: msg.increase,
			decrease: msg.decrease
		},
		icons: {
			increment: /* @__PURE__ */ jsx(PlusIcon, {
				size: 14,
				className: "size-3"
			}),
			decrement: /* @__PURE__ */ jsx(MinusIcon, {
				size: 14,
				className: "size-3"
			})
		},
		classNames: {
			root: cn(ROOT_CLASS, classNames.root),
			group: cn(GROUP_CLASS, classNames.group),
			input: cn(INPUT_CLASS, classNames.input),
			increment: cn(STEPPER_CLASS, classNames.increment),
			decrement: cn(STEPPER_CLASS, classNames.decrement)
		}
	});
}
/** The number field (see file header), plus its parts for composing your own. */
const NumberInput = /* @__PURE__ */ Object.assign(NumberInputPreset, {
	Root: NumberInputRoot,
	Group: NumberInputGroup,
	Input: NumberInputInput,
	Increment: NumberInputIncrement,
	Decrement: NumberInputDecrement
});
//#endregion
export { NumberInput, useNumberInputContext };
