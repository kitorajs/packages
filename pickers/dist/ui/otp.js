"use client";
import { otpAutoFocusIndex, otpGroups, otpModelOptions, useOtpContextApi } from "../react/use-otp.js";
import { useOtpRootModel } from "../react/index.js";
import { createContext, useContext, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "@kitora/ui/otp-field";
//#region src/ui/otp.tsx
const OtpContext = /* @__PURE__ */ createContext(null);
/** The enclosing `<OtpInput.Root>`'s api (value, slots, focus, clear). */
function useOtpContext() {
	const api = useContext(OtpContext);
	if (!api) throw new Error("<OtpInput.Slot> must be inside <OtpInput.Root>");
	return api;
}
/** The slot that takes the focus on mount (-1: none): decided once, because refocusing on every change would fight the user. */
const AutoFocusContext = /* @__PURE__ */ createContext(-1);
/** Hands the primitives' model to the parts in this kit's api shape. */
function Bridge({ label, children }) {
	const api = useOtpContextApi(label);
	return /* @__PURE__ */ jsx(OtpContext.Provider, {
		value: api,
		children: typeof children === "function" ? children(api) : children
	});
}
/** The one-time-code root: owns the code (see `useOtpInput`), posts it with a form and gives its api to the slots. */
function Root({ className, children, name, form, required, id, ...options }) {
	const model = otpModelOptions(options);
	const [autoFocusIndex] = useState(() => otpAutoFocusIndex(options));
	return /* @__PURE__ */ jsx(OTPFieldRoot, {
		...model,
		name,
		form,
		required,
		id,
		"data-slot": "otp-input",
		"aria-label": options.label ?? "One-time code",
		"data-invalid": options.invalid ? "" : void 0,
		className,
		children: /* @__PURE__ */ jsx(AutoFocusContext.Provider, {
			value: autoFocusIndex,
			children: /* @__PURE__ */ jsx(Bridge, {
				label: options.label,
				children
			})
		})
	});
}
/** A run of slots drawn as one group; put a `Separator` between groups. */
function Group(props) {
	return /* @__PURE__ */ jsx(OTPFieldGroup, {
		"data-slot": "otp-group",
		...props
	});
}
/** One character box of the code; give each slot its position with `index`. */
function Slot({ index, size = "md", className }) {
	const api = useOtpContext();
	const model = useOtpRootModel();
	const slot = api.slots[index];
	const autoFocusIndex = useContext(AutoFocusContext);
	return /* @__PURE__ */ jsx(OTPFieldInput, {
		index,
		size,
		autoFocus: autoFocusIndex === index || void 0,
		"aria-label": `${api.getRootProps()["aria-label"]}, character ${index + 1} of ${api.length}`,
		"data-caret": slot?.caret ? "" : void 0,
		className,
		"data-slot": "otp-slot",
		"aria-invalid": model.invalid || void 0
	});
}
/** The divider between two groups of slots, hidden from screen readers. */
function Separator({ className }) {
	return /* @__PURE__ */ jsx(OTPFieldSeparator, {
		"aria-hidden": true,
		className
	});
}
/** `<OtpInput.Root>` and its parts. */
const OtpInput = {
	Root,
	Group,
	Slot,
	Separator
};
/** The preset: N slots, grouped (the same groups and boxes as ui's `OTPField`, from this kit's parts). */
function OtpField({ groupSize, size, className, classNames, ...options }) {
	const groups = otpGroups(options.length ?? 6, groupSize);
	return /* @__PURE__ */ jsx(OtpInput.Root, {
		...options,
		className,
		children: groups.map((group, g) => /* @__PURE__ */ jsxs("span", {
			className: "contents",
			children: [g > 0 ? /* @__PURE__ */ jsx(OtpInput.Separator, { className: classNames?.separator }) : null, /* @__PURE__ */ jsx(OtpInput.Group, {
				className: classNames?.group,
				children: group.map((i) => /* @__PURE__ */ jsx(OtpInput.Slot, {
					index: i,
					size,
					className: classNames?.slot
				}, i))
			})]
		}, group[0]))
	});
}
//#endregion
export { OtpField, OtpInput, useOtpContext };
