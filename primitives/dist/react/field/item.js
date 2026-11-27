"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useCheckboxGroupContext } from "../checkbox-group-context.js";
import { fieldValidityMapping, useFieldRootContext } from "./context.js";
import { LabelableProvider } from "./labelable.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/field/item.tsx
const FieldItemContext = /* @__PURE__ */ React.createContext({
	disabled: false,
	inItem: false
});
if (process.env.NODE_ENV !== "production") FieldItemContext.displayName = "FieldItemContext";
/** The enclosing `Field.Item`'s context (not disabled outside one). */
function useFieldItemContext() {
	return React.useContext(FieldItemContext);
}
/** Groups individual items in a checkbox group or radio group with a label and description. Renders a `<div>`. */
function FieldItem(props) {
	const { disabled: disabledProp = false, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const { state, disabled: rootDisabled } = useFieldRootContext();
	const disabled = rootDisabled || disabledProp;
	const checkboxGroupContext = useCheckboxGroupContext();
	const controlId = checkboxGroupContext?.allValues !== void 0 ? checkboxGroupContext?.parent.id : void 0;
	const itemContext = React.useMemo(() => ({
		disabled,
		inItem: true
	}), [disabled]);
	const element = useRenderElement("div", props, {
		ref,
		state,
		props: elementProps,
		stateAttributesMapping: fieldValidityMapping
	});
	return /* @__PURE__ */ jsx(LabelableProvider, {
		controlId,
		children: /* @__PURE__ */ jsx(FieldItemContext.Provider, {
			value: itemContext,
			children: element
		})
	});
}
if (process.env.NODE_ENV !== "production") FieldItem.displayName = "FieldItem";
//#endregion
export { FieldItem, FieldItemContext, useFieldItemContext };
