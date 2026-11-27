"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { fieldValidityMapping, useFieldRootContext, useFormContext } from "./context.js";
import { useId as useId$1 } from "../useId.js";
import { useLabelableContext } from "./labelable.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/field/error.tsx
const mapping = {
	...fieldValidityMapping,
	...transitionStatusMapping
};
/** An error message displayed if the field control fails validation. Renders a `<div>`. */
function FieldError(props) {
	const { id: idProp, match, children, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const id = useId$1(idProp);
	const { validityData, state: fieldState, name } = useFieldRootContext();
	const { setMessageIds } = useLabelableContext();
	const { errors } = useFormContext();
	const formError = name ? errors[name] : null;
	const hasSpecificMatch = typeof match === "string";
	let rendered = false;
	if (match === true) rendered = true;
	else if (hasSpecificMatch) rendered = Boolean(validityData.state[match]);
	else rendered = Boolean(formError) || validityData.state.valid === false;
	const presence = usePresence(rendered);
	useIsoLayoutEffect(() => {
		if (!rendered || !id) return void 0;
		setMessageIds((ids) => ids.concat(id));
		return () => setMessageIds((ids) => ids.filter((item) => item !== id));
	}, [
		rendered,
		id,
		setMessageIds
	]);
	const [lastRenderedMessage, setLastRenderedMessage] = React.useState(null);
	const [lastRenderedMessageKey, setLastRenderedMessageKey] = React.useState(null);
	const clientErrorMessage = validityData.errors.length > 1 ? /* @__PURE__ */ jsx("ul", { children: validityData.errors.map((message) => /* @__PURE__ */ jsx("li", { children: message }, message)) }) : validityData.error;
	const formErrorMessage = Array.isArray(formError) && formError.length > 1 ? /* @__PURE__ */ jsx("ul", { children: formError.map((message) => /* @__PURE__ */ jsx("li", { children: message }, message)) }) : Array.isArray(formError) ? formError[0] : formError;
	const errorMessage = hasSpecificMatch ? clientErrorMessage : formErrorMessage || clientErrorMessage;
	let errorKey = validityData.error;
	if (formError != null) errorKey = Array.isArray(formError) ? JSON.stringify(formError) : formError;
	else if (validityData.errors.length > 1) errorKey = JSON.stringify(validityData.errors);
	if (rendered && errorKey !== lastRenderedMessageKey) {
		setLastRenderedMessageKey(errorKey);
		setLastRenderedMessage(errorMessage);
	}
	const state = {
		...fieldState,
		transitionStatus: transitionStatusOfPresence(presence.state)
	};
	const element = useRenderElement("div", props, {
		ref: [ref, presence.ref],
		state,
		props: [{
			id,
			children: children ?? (rendered ? errorMessage : lastRenderedMessage)
		}, elementProps],
		stateAttributesMapping: mapping,
		enabled: presence.mounted
	});
	return presence.mounted ? element : null;
}
if (process.env.NODE_ENV !== "production") FieldError.displayName = "FieldError";
//#endregion
export { FieldError };
