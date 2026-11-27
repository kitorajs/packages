"use client";
import { formatMeterValue, meterValueText } from "../../core/meter.js";
import { useDefaultLocale } from "../hydration-defaults.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { visuallyHidden } from "../visuallyHidden.js";
import { MeterRootContext } from "./MeterRootContext.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/meter/MeterRoot.tsx
/**
* Groups all parts of the meter and provides the value to screen readers (`role="meter"`). Renders a `<div>`.
* A meter is a scalar inside a known range (disk used, strength); for progress toward a goal use Progress.
*/
function MeterRoot(componentProps) {
	const { format, getAriaValueText, locale: localeProp, max = 100, min = 0, value, children, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const [labelId, setLabelId] = React.useState();
	const defaultLocale = useDefaultLocale();
	const formattedValue = formatMeterValue(value, localeProp ?? defaultLocale, format);
	const defaultProps = {
		"aria-labelledby": labelId,
		"aria-valuemax": max,
		"aria-valuemin": min,
		"aria-valuenow": value,
		"aria-valuetext": getAriaValueText ? getAriaValueText(formattedValue, value) : meterValueText(formattedValue, value, format !== void 0),
		role: "meter",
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
		value
	}), [
		formattedValue,
		max,
		min,
		value
	]);
	const element = useRenderElement("div", componentProps, {
		ref,
		props: [defaultProps, elementProps]
	});
	return /* @__PURE__ */ jsx(MeterRootContext.Provider, {
		value: contextValue,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") MeterRoot.displayName = "MeterRoot";
//#endregion
export { MeterRoot };
