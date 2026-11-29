"use client";
import { WCAG_AA_NORMAL, contrastRatio, formatRgb, parseColor, readableTextOn } from "../core/catalog/color.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { FieldOverlay, useOverlaySurface } from "./overlay.js";
import { defaultSwatches, swatchList } from "./color-swatches.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
import { ColorPicker, ColorSwatches } from "@kitora/pickers/ui";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
//#region src/fields/color.tsx
/** Colour the picker panel opens on while the field is empty or unparseable. */
const PICKER_FALLBACK = "#000000";
/** Swatches, a hex/rgb text box, the native picker and an optional contrast warning; stores canonical lowercase `#rrggbb`. */
function ColorField({ name, swatches, contrastAgainst, minContrast = WCAG_AA_NORMAL, ...rest }) {
	const msg = useMessages();
	const contrastRule = contrastAgainst ? [{
		rule: "contrast",
		args: {
			against: contrastAgainst,
			min: minContrast
		}
	}] : [];
	const warn = contrastRule.length ? [...rest.warn ?? [], ...contrastRule] : rest.warn;
	const f = useField(name, fieldOptions({
		...rest,
		warn,
		rules: [...rest.rules ?? [], { rule: "color" }]
	}, "color", { props: {
		contrastAgainst,
		minContrast: contrastAgainst ? minContrast : void 0
	} }));
	const value = typeof f.value === "string" ? f.value : "";
	const canonical = parseColor(value);
	const [draft, setDraft] = useState(null);
	const list = swatchList(swatches ?? defaultSwatches(msg));
	const off = rest.disabled || f.disabled;
	const [open, setOpen] = useState(false);
	const surface = useOverlaySurface();
	const openChange = (next) => {
		setOpen(next);
		if (!next) f.onBlur();
	};
	const choose = (hex) => {
		setDraft(null);
		f.setValue(hex);
	};
	const textColor = canonical ? parseColor(contrastAgainst) ?? readableTextOn(canonical) : null;
	const ratio = canonical && textColor ? contrastRatio(canonical, textColor) : null;
	const preview = /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: "inline-flex h-7 min-w-14 items-center justify-center rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input px-1.5 text-[11px] font-semibold tabular-nums",
		style: canonical && textColor ? {
			backgroundColor: canonical,
			color: textColor
		} : void 0,
		children: canonical ? msg.t("color.contrastBadge", { ratio: ratio?.toFixed(1) ?? "" }) : "—"
	});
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: canonical ? /* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-1.5",
			children: [/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "size-3.5 rounded-sm border border-input",
				style: { backgroundColor: canonical }
			}), /* @__PURE__ */ jsx("span", {
				className: "font-mono tabular-nums",
				children: canonical
			})]
		}) : null }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: true
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-1.5",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1.5",
				children: [
					/* @__PURE__ */ jsxs(Popover, {
						open: open && surface === "popover",
						onOpenChange: openChange,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-label": msg.t("color.openPicker"),
								disabled: off,
								className: "inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
								children: preview
							})
						}), /* @__PURE__ */ jsx(FieldOverlay, {
							surface,
							open,
							onOpenChange: openChange,
							title: rest.label ?? msg.t("color.openPicker"),
							popover: (body) => /* @__PURE__ */ jsx(PopoverContent, {
								className: "w-auto p-2",
								align: "start",
								children: body
							}),
							children: /* @__PURE__ */ jsxs(ColorPicker.Root, {
								value: canonical ?? PICKER_FALLBACK,
								onChange: choose,
								alpha: false,
								disabled: off,
								"aria-label": typeof rest.label === "string" ? rest.label : msg.t("color.openPicker"),
								className: surface === "sheet" ? "mx-auto" : void 0,
								children: [
									/* @__PURE__ */ jsx(ColorPicker.Area, {}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ jsx(ColorPicker.Sampler, {}),
											/* @__PURE__ */ jsx(ColorPicker.Preview, {}),
											/* @__PURE__ */ jsx(ColorPicker.Hue, { className: "min-w-0 flex-1" })
										]
									}),
									/* @__PURE__ */ jsx(ColorPicker.Inputs, {})
								]
							})
						})]
					}),
					/* @__PURE__ */ jsx(Input, {
						id: f.id,
						"aria-labelledby": f.labelledBy,
						name: f.name,
						autoComplete: rest.autoComplete ?? "off",
						spellCheck: false,
						disabled: off,
						placeholder: rest.placeholder ?? msg.t("color.placeholder"),
						"aria-invalid": f.error ? true : void 0,
						"aria-describedby": describedBy(f.id, f.error, rest.description),
						value: draft ?? value,
						className: "w-28 font-mono tabular-nums",
						onChange: (e) => {
							const text = e.target.value;
							setDraft(text);
							f.setValue(text === "" ? "" : parseColor(text) ?? text);
						},
						onKeyDown: (e) => {
							if (e.key === "Enter" && canonical) {
								e.preventDefault();
								setDraft(null);
							}
						},
						onBlur: () => {
							setDraft(null);
							f.onBlur();
						},
						onFocus: f.onFocus
					}),
					canonical ? /* @__PURE__ */ jsx("span", {
						className: "text-xs text-muted-foreground tabular-nums",
						children: formatRgb(canonical)
					}) : null
				]
			}), list.length ? /* @__PURE__ */ jsx(ColorSwatches, {
				swatches: list,
				value: canonical,
				onChange: choose,
				columns: list.length,
				label: msg.t("color.presets"),
				disabled: off,
				className: "w-fit"
			}) : null]
		})
	});
}
//#endregion
export { ColorField };
