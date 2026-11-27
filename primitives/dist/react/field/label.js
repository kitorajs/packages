"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { fieldValidityMapping, useFieldRootContext } from "./context.js";
import { useLabel, useLabelableContext } from "./labelable.js";
import "react";
//#region src/react/field/label.tsx
/** An accessible label that is automatically associated with the field control. Renders a `<label>`. */
function FieldLabel(props) {
	const { id: idProp, nativeLabel = true, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const fieldRootContext = useFieldRootContext();
	const { labelId } = useLabelableContext();
	const labelProps = useLabel({
		id: labelId ?? idProp,
		native: nativeLabel,
		focusGroup: fieldRootContext.focusControl
	});
	return useRenderElement("label", props, {
		ref,
		state: fieldRootContext.state,
		props: [labelProps, elementProps],
		stateAttributesMapping: fieldValidityMapping
	});
}
if (process.env.NODE_ENV !== "production") FieldLabel.displayName = "FieldLabel";
//#endregion
export { FieldLabel };
