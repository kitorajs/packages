"use client";
import { normalizeHex } from "../core/color.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { FALLBACK_HEX, useColor } from "../react/use-color.js";
import { useColorSampler } from "../react/use-color-sampler.js";
import { usePickersMessages } from "./messages.js";
import { AlphaSlider, CHECKERBOARD_STYLE, ColorArea, HueSlider } from "./color-sliders.js";
import { ColorInputs } from "./color-inputs.js";
import { ColorSwatches, DEFAULT_COLOR_SWATCHES } from "./color-swatches.js";
import { createContext, useContext, useId, useRef } from "react";
import { HiddenInputs, RequiredProxy, useFieldControl } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { PipetteIcon } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { EnsureOverlayUi, Popover } from "@kitora/overlay";
//#region src/ui/color-picker.tsx
/** Samples a colour through a `ColorSampler`; renders nothing where the sampler is unsupported. */
function EyeDropperButton({ onPick, sampler, disabled, className, children }) {
	const { supported, sample, label } = useColorSampler(sampler);
	if (!supported) return null;
	const pick = async () => {
		const hex = await sample();
		if (hex) onPick(hex);
	};
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "icon-sm",
			variant: "ghost",
			"aria-label": label,
			disabled,
			onClick: () => void pick(),
			className,
			"data-slot": "color-sampler",
			children: children ?? /* @__PURE__ */ jsx(PipetteIcon, {
				size: 16,
				strokeWidth: 1.5
			})
		})
	});
}
const ColorPickerContext = /* @__PURE__ */ createContext(null);
/** Set by `ColorPickerPopover` around its panel: the trigger is the form control, so the panel inside binds and posts nothing. */
const ColorPickerNestedContext = /* @__PURE__ */ createContext(false);
/** The colour state from the nearest `ColorPicker.Root`; throws outside one so a misplaced part fails loudly. */
function useColorPickerContext() {
	const ctx = useContext(ColorPickerContext);
	if (!ctx) throw new Error("ColorPicker parts must sit inside <ColorPicker.Root>");
	return ctx;
}
/**
* Owns the colour (controlled or not, see `useColor`) and provides it to the parts. With `name` it posts the colour with
* a form; inside a `Field` the Field's label names the group, its description and error describe it, and its `disabled`
* and `invalid` reach the parts.
*/
function ColorPickerRoot({ disabled: disabledProp = false, className, classNames = {}, children, "aria-label": ariaLabelProp, name, form, required, invalid, id, ...options }) {
	const msg = usePickersMessages();
	const color = useColor(options);
	const groupRef = useRef(null);
	const nested = useContext(ColorPickerNestedContext);
	const binding = useFieldControl({
		id,
		value: color.hex,
		name,
		disabled: disabledProp,
		invalid,
		ignoreField: nested,
		focusTarget: () => groupRef.current?.querySelector("[tabindex=\"0\"], input, button")
	});
	const disabled = binding.disabled;
	const labelledBy = binding.labelId !== void 0 && ariaLabelProp === void 0 ? binding.labelId : void 0;
	return /* @__PURE__ */ jsx(ColorPickerContext.Provider, {
		value: {
			color,
			disabled,
			classNames
		},
		children: /* @__PURE__ */ jsxs("div", {
			ref: groupRef,
			id: binding.inField || id !== void 0 ? binding.id : void 0,
			className: cn("relative flex w-60 flex-col gap-2 text-[13px]", classNames.root, className),
			role: "group",
			"aria-label": labelledBy ? void 0 : ariaLabelProp ?? msg.colourPicker,
			"aria-labelledby": labelledBy,
			"aria-describedby": binding.describedBy,
			"data-slot": "color-picker",
			"data-disabled": disabled || void 0,
			"data-invalid": binding.invalid || void 0,
			children: [children, nested ? null : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(HiddenInputs, {
				name: binding.name,
				value: color.hex,
				form,
				disabled
			}), /* @__PURE__ */ jsx(RequiredProxy, {
				required,
				filled: true,
				form,
				disabled
			})] })]
		})
	});
}
/** The saturation × value area. */
function ColorPickerArea({ className }) {
	const { color, disabled, classNames } = useColorPickerContext();
	return /* @__PURE__ */ jsx(ColorArea, {
		value: color.hsva,
		onChange: color.setHsva,
		disabled,
		className: cn(classNames.area, className)
	});
}
/** The hue slider. */
function ColorPickerHue({ className }) {
	const { color, disabled, classNames } = useColorPickerContext();
	return /* @__PURE__ */ jsx(HueSlider, {
		value: color.hsva,
		onChange: color.setHsva,
		disabled,
		className: cn(classNames.hue, className)
	});
}
/** The opacity slider; renders nothing when the root has `alpha={false}`. */
function ColorPickerAlpha({ className }) {
	const { color, disabled, classNames } = useColorPickerContext();
	if (!color.alpha) return null;
	return /* @__PURE__ */ jsx(AlphaSlider, {
		value: color.hsva,
		onChange: color.setHsva,
		disabled,
		className: cn(classNames.alpha, className)
	});
}
/** A swatch of the current colour over a checkerboard. */
function ColorPickerPreview({ className }) {
	const { color, classNames } = useColorPickerContext();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "color-preview",
		className: cn("relative size-7 shrink-0 overflow-hidden rounded-md ring-1 ring-black/10 ring-inset dark:ring-white/15", classNames.preview, className),
		style: CHECKERBOARD_STYLE,
		children: /* @__PURE__ */ jsx("div", {
			className: "absolute inset-0",
			style: { backgroundColor: color.hex },
			role: "img",
			"aria-label": `Current colour ${color.hex}`
		})
	});
}
/** The typed inputs with a format switch. */
function ColorPickerInputs({ className, formats }) {
	const { color, disabled, classNames } = useColorPickerContext();
	return /* @__PURE__ */ jsx(ColorInputs, {
		value: color.hsva,
		onChange: color.setHsva,
		alpha: color.alpha,
		formats,
		disabled,
		className: cn(classNames.inputs, className)
	});
}
/** Preset swatches; renders nothing for an empty list. */
function ColorPickerSwatches({ className, swatches = DEFAULT_COLOR_SWATCHES, columns }) {
	const { color, disabled, classNames } = useColorPickerContext();
	if (swatches.length === 0) return null;
	return /* @__PURE__ */ jsx(ColorSwatches, {
		swatches,
		value: color.hex,
		onChange: color.setColor,
		columns,
		disabled,
		className: cn(classNames.swatches, className)
	});
}
/** The sampler button (default the browser EyeDropper; pass any `ColorSampler`). */
function ColorPickerSampler({ className, sampler, children }) {
	const { color, disabled, classNames } = useColorPickerContext();
	return /* @__PURE__ */ jsx(EyeDropperButton, {
		onPick: color.setColor,
		sampler,
		disabled,
		className: cn(classNames.sampler, className),
		children
	});
}
/** The ready-made colour panel, composed only from the public parts: area, sampler, preview, sliders, inputs, swatches. */
function ColorPickerPreset({ swatches = DEFAULT_COLOR_SWATCHES, swatchColumns, formats, eyeDropper = true, sampler, ...root }) {
	return /* @__PURE__ */ jsxs(ColorPickerRoot, {
		...root,
		children: [
			/* @__PURE__ */ jsx(ColorPickerArea, {}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [
					eyeDropper ? /* @__PURE__ */ jsx(ColorPickerSampler, { sampler }) : null,
					/* @__PURE__ */ jsx(ColorPickerPreview, {}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex min-w-0 flex-1 flex-col gap-2",
						children: [/* @__PURE__ */ jsx(ColorPickerHue, {}), /* @__PURE__ */ jsx(ColorPickerAlpha, {})]
					})
				]
			}),
			/* @__PURE__ */ jsx(ColorPickerInputs, { formats }),
			swatches.length > 0 ? /* @__PURE__ */ jsx("div", {
				className: "border-t border-border pt-2",
				children: /* @__PURE__ */ jsx(ColorPickerSwatches, {
					swatches,
					columns: swatchColumns
				})
			}) : null
		]
	});
}
/** The inline colour panel (see file header), plus its parts for composing your own. */
const ColorPicker = /* @__PURE__ */ Object.assign(ColorPickerPreset, {
	Root: ColorPickerRoot,
	Area: ColorPickerArea,
	Hue: ColorPickerHue,
	Alpha: ColorPickerAlpha,
	Preview: ColorPickerPreview,
	Inputs: ColorPickerInputs,
	Swatches: ColorPickerSwatches,
	Sampler: ColorPickerSampler
});
/** A swatch button that opens {@link ColorPicker} in the overlay kit's Popover; changes apply live as you drag. */
function ColorPickerPopover({ label: labelProp, showValue = true, side = "bottom", align = "start", triggerClassName, className, value: controlled, defaultValue = FALLBACK_HEX, onChange, name, form, required, invalid, id, ...picker }) {
	const msg = usePickersMessages();
	const label = labelProp ?? msg.colour;
	const [value, setValue] = useControllableState({
		value: controlled,
		defaultValue,
		onChange
	});
	const hex = normalizeHex(value) ?? "#000000";
	const binding = useFieldControl({
		id,
		value: hex,
		name,
		disabled: picker.disabled,
		invalid
	});
	const hexId = useId();
	const named = binding.labelId !== void 0 && labelProp === void 0;
	return /* @__PURE__ */ jsxs(EnsureOverlayUi, { children: [
		/* @__PURE__ */ jsx(Popover, {
			name: label,
			side,
			align,
			className: cn("p-2", className),
			trigger: /* @__PURE__ */ jsxs(Button, {
				type: "button",
				size: showValue ? "sm" : "icon-sm",
				variant: "outline",
				id: binding.inField || id !== void 0 ? binding.id : void 0,
				"aria-label": named ? void 0 : `${label}: ${hex}`,
				"aria-labelledby": named ? `${binding.labelId} ${hexId}` : void 0,
				"aria-describedby": binding.describedBy,
				"aria-invalid": binding.invalid || void 0,
				disabled: binding.disabled,
				className: cn(showValue && "justify-start px-1.5 font-mono tabular-nums", triggerClassName),
				children: [/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "relative size-4 shrink-0 overflow-hidden rounded-sm ring-1 ring-black/15 ring-inset dark:ring-white/20",
					style: CHECKERBOARD_STYLE,
					children: /* @__PURE__ */ jsx("span", {
						className: "absolute inset-0",
						style: { backgroundColor: hex }
					})
				}), showValue ? /* @__PURE__ */ jsx("span", {
					id: hexId,
					className: "text-[12px]",
					children: hex
				}) : /* @__PURE__ */ jsx("span", {
					id: hexId,
					hidden: true,
					children: hex
				})]
			}),
			children: /* @__PURE__ */ jsx(ColorPickerNestedContext.Provider, {
				value: true,
				children: /* @__PURE__ */ jsx(ColorPicker, {
					...picker,
					disabled: binding.disabled,
					value,
					onChange: setValue
				})
			})
		}),
		/* @__PURE__ */ jsx(HiddenInputs, {
			name: binding.name,
			value: hex,
			form,
			disabled: binding.disabled
		}),
		/* @__PURE__ */ jsx(RequiredProxy, {
			required,
			filled: true,
			form,
			disabled: binding.disabled
		})
	] });
}
//#endregion
export { ColorPicker, ColorPickerPopover, EyeDropperButton, useColorPickerContext };
