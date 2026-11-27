"use client";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "./useRenderElement.js";
import { FieldsetRootContext, useFieldsetRootContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/fieldset.tsx
/** Groups a shared legend with related controls. Renders a `<fieldset>`. */
function FieldsetRoot(props) {
	const { disabled = false, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const [legendId, setLegendId] = React.useState(void 0);
	const element = useRenderElement("fieldset", props, {
		ref,
		state: { disabled },
		props: [{ "aria-labelledby": legendId }, elementProps]
	});
	const context = React.useMemo(() => ({
		legendId,
		setLegendId,
		disabled
	}), [legendId, disabled]);
	return /* @__PURE__ */ jsx(FieldsetRootContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") FieldsetRoot.displayName = "FieldsetRoot";
/** An accessible label that is automatically associated with the fieldset. Renders a `<div>`. */
function FieldsetLegend(props) {
	const { id: idProp, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const { disabled, setLegendId } = useFieldsetRootContext();
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		setLegendId(id);
		return () => setLegendId(void 0);
	}, [setLegendId, id]);
	return useRenderElement("div", props, {
		ref,
		state: { disabled: disabled ?? false },
		props: [{ id }, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") FieldsetLegend.displayName = "FieldsetLegend";
//#endregion
export { FieldsetLegend, FieldsetRoot };
