"use client";
import { combineValidity } from "../../core/field.js";
import { usePresence } from "../presence.js";
import { transitionStatusOfPresence } from "../transition-status.js";
import { useFieldRootContext } from "./context.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx } from "react/jsx-runtime";
//#region src/react/field/validity.tsx
/** Used to display a custom message based on the field's validity. Its child is a function of the validity state. */
function FieldValidity(props) {
	const { children } = props;
	const { validityData, invalid } = useFieldRootContext();
	const combined = React.useMemo(() => combineValidity(validityData, invalid === true), [validityData, invalid]);
	const isInvalid = combined.state.valid === false;
	const presence = usePresence(isInvalid);
	const state = React.useMemo(() => ({
		...combined,
		validity: combined.state,
		transitionStatus: transitionStatusOfPresence(presence.state)
	}), [combined, presence.state]);
	return /* @__PURE__ */ jsx(Fragment$1, { children: children(state) });
}
if (process.env.NODE_ENV !== "production") FieldValidity.displayName = "FieldValidity";
//#endregion
export { FieldValidity };
