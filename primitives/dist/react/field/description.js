"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { fieldValidityMapping, useFieldRootContext } from "./context.js";
import { useId as useId$1 } from "../useId.js";
import { useLabelableContext } from "./labelable.js";
import "react";
//#region src/react/field/description.tsx
/** A paragraph with additional information about the field. Renders a `<p>`. */
function FieldDescription(props) {
	const { id: idProp, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const id = useId$1(idProp);
	const fieldRootContext = useFieldRootContext();
	const { setMessageIds } = useLabelableContext();
	useIsoLayoutEffect(() => {
		if (!id) return void 0;
		setMessageIds((ids) => ids.concat(id));
		return () => setMessageIds((ids) => ids.filter((item) => item !== id));
	}, [id, setMessageIds]);
	return useRenderElement("p", props, {
		ref,
		state: fieldRootContext.state,
		props: [{ id }, elementProps],
		stateAttributesMapping: fieldValidityMapping
	});
}
if (process.env.NODE_ENV !== "production") FieldDescription.displayName = "FieldDescription";
//#endregion
export { FieldDescription };
