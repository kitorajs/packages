"use client";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, TextChrome, describedBy, useAdornments } from "./field-shell.js";
import { fieldOptions, nativeAttrs } from "./field-options.js";
import { jsx } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
//#region src/fields/codec.tsx
/** A text input that shows a formatted string while the store holds the canonical value, through a `codec` (masks, currency, normalization). */
function CodecField({ name, codec, inputMode, ref, inputProps, ...rest }) {
	const f = useField(name, fieldOptions(rest, "codec"));
	const adorn = useAdornments(f.name, f.value, rest.prefix, rest.suffix);
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: codec.format(f.value) }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx(TextChrome, {
			prefix: adorn.prefix,
			suffix: adorn.suffix,
			length: codec.format(f.value).length,
			children: /* @__PURE__ */ jsx(Input, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				ref,
				...nativeAttrs(rest),
				inputMode,
				value: codec.format(f.value),
				placeholder: rest.placeholder,
				disabled: rest.disabled || f.disabled,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				onChange: (e) => f.setValue(codec.parse(e.target.value)),
				onBlur: f.onBlur,
				onFocus: f.onFocus,
				...inputProps
			})
		})
	});
}
/** Canonical = digits-only string; display = grouped US phone "(123) 456-7890". */
const usPhoneCodec = {
	format: (v) => {
		const d = (v ?? "").replace(/\D/g, "").slice(0, 10);
		if (d.length === 0) return "";
		if (d.length < 4) return `(${d}`;
		if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
		return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
	},
	parse: (s) => s.replace(/\D/g, "").slice(0, 10)
};
/** Canonical = number (or NaN when empty); display = thousands-grouped string. */
const integerCodec = {
	format: (v) => v == null || Number.isNaN(v) ? "" : Math.trunc(v).toLocaleString("en-US"),
	parse: (s) => {
		const digits = s.replace(/[^\d-]/g, "");
		return digits === "" || digits === "-" ? NaN : Number.parseInt(digits, 10);
	}
};
/** Canonical = USD cents (integer); display = "$1,234.56". */
const usdCentsCodec = {
	format: (v) => v == null || Number.isNaN(v) ? "" : `$${(v / 100).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})}`,
	parse: (s) => {
		const n = Number.parseFloat(s.replace(/[^\d.]/g, ""));
		return Number.isNaN(n) ? NaN : Math.round(n * 100);
	}
};
/** Canonical = uppercased, trimmed string (SKUs, codes). */
const upperCodec = {
	format: (v) => v ?? "",
	parse: (s) => s.toUpperCase()
};
/** Build a string codec from any string→string normalizer. */
function normalizeCodec(normalize) {
	return {
		format: (v) => v ?? "",
		parse: (s) => normalize(s)
	};
}
//#endregion
export { CodecField, integerCodec, normalizeCodec, upperCodec, usPhoneCodec, usdCentsCodec };
