"use client";
import { MessagesProvider } from "../react/messages.js";
import { createContext, useContext, useMemo } from "react";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { PortalContainerProvider } from "@kitora/primitives/react";
import { FIELD_OVERLAY_PREFERENCES } from "@kitora/overlay";
//#region src/fields/field-config.tsx
/**
* Where pickers (select, multi-select, date, time) open (H23): `auto` = a
* popover from `md` up with a fine pointer, and a bottom sheet below `md` or
* under a touch pointer (decided after mount, so server HTML is always the
* popover variant); `popover` / `sheet` force one. The overlay kit's
* `FIELD_OVERLAY_PREFERENCES`, the same rule the pickers' `DatePicker` reads.
*/
const OVERLAY_SURFACE_PREFS = FIELD_OVERLAY_PREFERENCES;
/** The config every field reads when no `FieldConfigProvider` is mounted. */
const DEFAULT_FIELD_CONFIG = {
	labelPlacement: "top",
	density: "md",
	dir: "ltr",
	readOnly: false,
	classNames: {},
	messages: {},
	overlay: "auto",
	secretMasking: "password",
	helpDisplay: "popover",
	helpProps: {}
};
const FieldConfigContext = /* @__PURE__ */ createContext(DEFAULT_FIELD_CONFIG);
/** The nearest field config (class slots and messages), or the default. */
function useFieldConfig() {
	return useContext(FieldConfigContext);
}
/** The attributes a popup's portal node takes from a provider: its token overrides as a `style` and its own `dir`. */
function popupScopeAttributes(tokens, dir) {
	const style = Object.entries(tokens ?? {}).map(([name, v]) => `${name}: ${v}`).join("; ");
	const out = {
		...style ? { style } : {},
		...dir ? { dir } : {}
	};
	return Object.keys(out).length > 0 ? out : void 0;
}
function usePopupScope(tokens, dir) {
	const key = JSON.stringify([tokens ?? null, dir ?? null]);
	return useMemo(() => {
		const [t, d] = JSON.parse(key);
		return popupScopeAttributes(t ?? void 0, d ?? void 0);
	}, [key]);
}
/**
* Provide field presentation config to everything below. Nests: only the props
* you pass override the parent config; `classNames` shallow-merge. Renders a
* wrapper that carries `dir` + theming-token CSS vars so native RTL + token
* overrides take effect for all descendant fields.
*/
function FieldConfigProvider({ labelPlacement, density, dir, readOnly, classNames, messages, overlay, secretMasking, renderHelp, helpDisplay, helpProps, tokens, className, style, children }) {
	const parent = useFieldConfig();
	const value = useMemo(() => ({
		labelPlacement: labelPlacement ?? parent.labelPlacement,
		density: density ?? parent.density,
		dir: dir ?? parent.dir,
		readOnly: readOnly ?? parent.readOnly,
		classNames: {
			...parent.classNames,
			...classNames
		},
		messages: {
			...parent.messages,
			...messages
		},
		overlay: overlay ?? parent.overlay,
		secretMasking: secretMasking ?? parent.secretMasking,
		renderHelp: renderHelp ?? parent.renderHelp,
		helpDisplay: helpDisplay ?? parent.helpDisplay,
		helpProps: helpProps === void 0 ? parent.helpProps : {
			...parent.helpProps,
			...helpProps,
			classNames: {
				...parent.helpProps.classNames,
				...helpProps.classNames
			},
			labels: {
				...parent.helpProps.labels,
				...helpProps.labels
			}
		}
	}), [
		labelPlacement,
		density,
		dir,
		readOnly,
		classNames,
		messages,
		overlay,
		secretMasking,
		renderHelp,
		helpDisplay,
		helpProps,
		parent
	]);
	const mergedStyle = {
		[FIELD_GAP_VAR]: FIELD_GAP[value.density],
		...tokens,
		...style
	};
	const portal = usePopupScope(tokens, dir);
	const body = messages === void 0 ? children : /* @__PURE__ */ jsx(MessagesProvider, {
		messages,
		children
	});
	return /* @__PURE__ */ jsx(FieldConfigContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			dir: value.dir,
			style: mergedStyle,
			className: cn(className),
			"data-density": value.density,
			children: portal ? /* @__PURE__ */ jsx(PortalContainerProvider, {
				attributes: portal,
				children: body
			}) : body
		})
	});
}
/**
* Static read-only rendering of a field value (B13 view mode). Used by FieldShell
* when the field config is `readOnly`. Stays in the a11y tree (it's text, not a
* disabled control), so the value is still announced.
*/
function ReadOnlyValue({ value, placeholder = "—", className, dir }) {
	const empty = value == null || value === "" || Array.isArray(value) && value.length === 0 || typeof value === "number" && Number.isNaN(value);
	return /* @__PURE__ */ jsx("div", {
		"data-readonly": "",
		className: cn("flex min-h-7 items-center rounded-md px-0.5 py-1 text-[13px]", empty && "text-muted-foreground", className),
		children: empty ? placeholder : /* @__PURE__ */ jsx("bdi", {
			dir,
			children: value
		})
	});
}
/**
* Density → shell gap, label text size, and the size of the ui/* controls inside the shell.
* `md` (the default) is the catalog's compact power-user scale: 13px text, h-7 controls, 4px
* label gap. The control sizes are descendant selectors on the shell because the controls are the
* shared ui/* primitives (h-8 by default); a selector one step more specific than theirs resizes
* them without forking them. Custom catalog controls (date, time, tags…) are h-7 at the source.
*/
function densityClasses(density) {
	switch (density) {
		case "sm": return {
			gap: "gap-0.5",
			label: "text-xs",
			control: CONTROL_SIZE_CLASS.sm
		};
		case "lg": return {
			gap: "gap-2",
			label: "text-sm",
			control: CONTROL_SIZE_CLASS.lg
		};
		default: return {
			gap: "gap-1",
			label: "text-[13px]",
			control: CONTROL_SIZE_CLASS.md
		};
	}
}
/** The CSS variable `<Form layout="stack">` spaces its fields with (react/components STACK_STYLE). */
const FIELD_GAP_VAR = "--form-field-gap";
/**
* The default gap between fields, the one source `<Form>`'s stack, `FormGrid`'s default and `Section` read (through
* {@link FIELD_GAP_VAR}): four of the theme's spacing units, so it follows the theme's density (16px compact, about 19px
* comfortable). A field's help line sits 4px under its control and this far over the next field, so it reads as the
* field's own.
*/
const DEFAULT_FIELD_GAP = "calc(var(--spacing, 0.25rem) * 4)";
/** Gap between fields per field density, in the theme's spacing units (`md` is {@link DEFAULT_FIELD_GAP}). */
const FIELD_GAP = {
	sm: "calc(var(--spacing, 0.25rem) * 3)",
	md: DEFAULT_FIELD_GAP,
	lg: "calc(var(--spacing, 0.25rem) * 5)"
};
/** ui/* control sizing per density (input, textarea, input-group); selects take `size="sm"` at the source. */
const CONTROL_SIZE_CLASS = {
	sm: "[&_[data-slot=input]]:h-6 [&_[data-slot=input]:not([data-end-adornment])]:px-2 [&_[data-slot=input][data-end-adornment]]:ps-2 [&_[data-slot=input]]:text-xs [&_[data-slot=textarea]]:text-xs [&_[data-slot=input-group]]:h-6",
	md: "[&_[data-slot=input]]:h-7 [&_[data-slot=input]:not([data-end-adornment])]:px-2 [&_[data-slot=input][data-end-adornment]]:ps-2 [&_[data-slot=input]]:text-[13px] [&_[data-slot=textarea]]:px-2 [&_[data-slot=textarea]]:text-[13px] [&_[data-slot=input-group]]:h-7",
	lg: "[&_[data-slot=input]]:h-9 [&_[data-slot=input]]:text-sm [&_[data-slot=textarea]]:text-sm [&_[data-slot=input-group]]:h-9"
};
//#endregion
export { CONTROL_SIZE_CLASS, DEFAULT_FIELD_CONFIG, DEFAULT_FIELD_GAP, FIELD_GAP, FIELD_GAP_VAR, FieldConfigProvider, OVERLAY_SURFACE_PREFS, ReadOnlyValue, densityClasses, popupScopeAttributes, useFieldConfig };
