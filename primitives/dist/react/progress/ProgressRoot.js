"use client";
import { formatProgressValue, progressStatus, progressValueText } from "../../core/progress.js";
import { useDefaultLocale } from "../hydration-defaults.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { visuallyHidden } from "../visuallyHidden.js";
import { ProgressRootContext, progressStateAttributesMapping } from "./ProgressRootContext.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/progress/ProgressRoot.tsx
/** Not announced: lets assistive tech treat the bar as having content (Base UI's own workaround). */
/**
* Groups all parts of the progress bar and provides the task completion status to screen readers.
* Renders a `<div>` with `role="progressbar"`.
*/
function ProgressRoot(componentProps) {
	const { format, getAriaValueText = progressValueText, locale: localeProp, max = 100, min = 0, value, children, ref, ...rest } = componentProps;
	const defaultLocale = useDefaultLocale();
	const locale = localeProp ?? defaultLocale;
	const elementProps = omitRenderProps(rest);
	const [labelId, setLabelId] = React.useState();
	const status = progressStatus(value, max);
	const formattedValue = formatProgressValue(value, locale, format);
	const state = React.useMemo(() => ({ status }), [status]);
	const defaultProps = {
		"aria-labelledby": labelId,
		"aria-valuemax": max,
		"aria-valuemin": min,
		"aria-valuenow": value ?? void 0,
		"aria-valuetext": getAriaValueText(formattedValue, value),
		role: "progressbar",
		children: /* @__PURE__ */ jsxs(React.Fragment, { children: [children, /* @__PURE__ */ jsx("span", {
			role: "presentation",
			style: visuallyHidden,
			children: "x"
		})] })
	};
	const contextValue = React.useMemo(() => ({
		formattedValue,
		max,
		min,
		setLabelId,
		state,
		status,
		value
	}), [
		formattedValue,
		max,
		min,
		state,
		status,
		value
	]);
	const element = useRenderElement("div", componentProps, {
		state,
		ref,
		props: [defaultProps, elementProps],
		stateAttributesMapping: progressStateAttributesMapping
	});
	return /* @__PURE__ */ jsx(ProgressRootContext.Provider, {
		value: contextValue,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ProgressRoot.displayName = "ProgressRoot";
//#endregion
export { ProgressRoot };
