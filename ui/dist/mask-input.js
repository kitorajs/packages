"use client";
import { Input as Input$1 } from "./input.js";
import { mergeProps, useMask, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { applyMask } from "@kitora/primitives/core";
//#region src/mask-input.tsx
/** A text field that formats what is typed to a pattern (a phone number, a card, a date), keeps the raw value apart from the shown one, and reports an incomplete value as invalid. */
function MaskInput({ mask, tokens, transform, value, defaultValue, onValueChange, showMask = "never", placeholderChar = "_", submit = "raw", incompleteMessage = "Enter the complete value.", name, form, disabled, placeholder, dir, type = "text", size, ref, "aria-invalid": ariaInvalid, ...props }) {
	const masked = useMask({
		mask,
		tokens,
		transform,
		value,
		defaultValue,
		onValueChange,
		showMask,
		placeholderChar
	});
	const { ref: maskRef, ...maskProps } = masked.inputProps;
	const inputRef = React.useRef(null);
	const mergedRef = useMergedRefs(ref, maskRef, inputRef);
	const [blurred, setBlurred] = React.useState(false);
	const incomplete = masked.raw.length > 0 && !masked.complete;
	React.useEffect(() => {
		inputRef.current?.setCustomValidity(incomplete ? incompleteMessage : "");
	}, [incomplete, incompleteMessage]);
	const pattern = placeholder ?? applyMask("", mask, {
		tokens,
		showPlaceholder: true,
		placeholderChar
	}).display;
	const numeric = maskProps.inputMode === "numeric";
	const invalid = ariaInvalid ?? (blurred && incomplete ? true : void 0);
	const postsRaw = submit === "raw" && name !== void 0;
	const merged = mergeProps(maskProps, props, { onBlur: () => setBlurred(true) });
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Input$1, {
		...merged,
		ref: mergedRef,
		type,
		size,
		name: postsRaw ? void 0 : name,
		form,
		disabled,
		placeholder: pattern || void 0,
		dir: dir ?? (numeric ? "ltr" : void 0),
		...invalid === void 0 ? {} : { "aria-invalid": invalid },
		"data-complete": masked.complete ? "" : void 0
	}), postsRaw ? /* @__PURE__ */ jsx("input", {
		type: "hidden",
		name,
		value: masked.raw,
		form,
		disabled
	}) : null] });
}
//#endregion
export { MaskInput };
