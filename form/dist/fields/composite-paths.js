"use client";
import { textOf } from "../core/model/runtime.js";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useFormState } from "../react/hooks.js";
import { useModelComposite } from "../react/composite.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, NativeValue, describedBy, labelIdOf } from "./field-shell.js";
import { OptionSelect } from "./option-select.js";
import { useCallback, useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Checkbox } from "@kitora/ui/checkbox";
import { Switch } from "@kitora/ui/switch";
//#region src/fields/composite-paths.tsx
/** Separates path values inside the re-render key (never part of a JSON string). */
const KEY_SEPARATOR = "\0";
/** Bind a control to several paths (see the module comment). */
function useCompositeValue(spec) {
	const store = useFormStore();
	const { paths, read, write } = spec;
	const snapshot = useCallback(() => Object.fromEntries(paths.map((p) => [p, store.getValue(p)])), [store, paths]);
	useFormState(useCallback(() => paths.map((p) => JSON.stringify(store.getValue(p)) ?? "").join(KEY_SEPARATOR), [store, paths]));
	return {
		value: read(snapshot()),
		setValue: useCallback((next) => {
			const writes = write(next, snapshot());
			store.batch(() => {
				for (const w of writes) store.setValue(w.path, w.value, { origin: "user" });
			}, { origin: "user" });
		}, [
			store,
			write,
			snapshot
		])
	};
}
/** A switch whose on/off is read from and written to several paths (`CompositeSpec<boolean>`). */
function CompositeSwitchField({ label, labelAddon, labelEnd, help, renderHelp, helpDisplay, description, disabled, ...spec }) {
	const msg = useMessages();
	const id = useId();
	const { value, setValue } = useCompositeValue(spec);
	return /* @__PURE__ */ jsx(FieldShell, {
		htmlFor: id,
		label,
		...labelSlotsOf({
			labelAddon,
			labelEnd,
			help,
			renderHelp,
			helpDisplay
		}),
		description,
		inlineLabel: true,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: msg.t(value ? "boolean.on" : "boolean.off") }),
		children: /* @__PURE__ */ jsx(Switch, {
			id,
			"aria-labelledby": labelIdOf(id),
			"aria-describedby": describedBy(id, void 0, description),
			checked: value,
			disabled,
			onCheckedChange: (checked) => setValue(checked)
		})
	});
}
/** Control types a model composite renders out of the box; anything else shows an error placeholder. */
const COMPOSITE_CONTROLS = {
	switch: "switch",
	checkbox: "checkbox",
	select: "select"
};
/** A select composite's options from `props.options` (`[{ value, label }]`, JSON). */
function optionsOf(props) {
	const raw = props?.options;
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const o of raw) {
		if (typeof o !== "object" || o === null || Array.isArray(o)) continue;
		const v = o.value;
		if (typeof v !== "string") continue;
		out.push({
			value: v,
			label: typeof o.label === "string" ? o.label : v
		});
	}
	return out;
}
/** Renders the control for `type` (switch / checkbox / select) in the field chrome. */
function CompositeControl({ type, label, labelAddon, labelEnd, help, renderHelp, helpDisplay, description, value, onChange, disabled, readOnly, postName, props }) {
	const msg = useMessages();
	const id = useId();
	const post = /* @__PURE__ */ jsx(NativeValue, {
		name: postName,
		value
	});
	if (type === COMPOSITE_CONTROLS.switch || type === COMPOSITE_CONTROLS.checkbox) {
		const on = value === true;
		const Control = type === COMPOSITE_CONTROLS.switch ? Switch : Checkbox;
		return /* @__PURE__ */ jsxs(FieldShell, {
			htmlFor: id,
			label,
			...labelSlotsOf({
				labelAddon,
				labelEnd,
				help,
				renderHelp,
				helpDisplay
			}),
			description,
			inlineLabel: true,
			readOnly,
			readOnlyContent: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ReadOnlyValue, { value: msg.t(on ? "boolean.on" : "boolean.off") }), post] }),
			children: [/* @__PURE__ */ jsx(Control, {
				id,
				"aria-labelledby": labelIdOf(id),
				"aria-describedby": describedBy(id, void 0, description),
				checked: on,
				disabled,
				onCheckedChange: (checked) => onChange(checked),
				"data-composite": postName
			}), post]
		});
	}
	if (type === COMPOSITE_CONTROLS.select) {
		const options = optionsOf(props);
		const current = typeof value === "string" ? value : "";
		return /* @__PURE__ */ jsxs(FieldShell, {
			htmlFor: id,
			label,
			...labelSlotsOf({
				labelAddon,
				labelEnd,
				help,
				renderHelp,
				helpDisplay
			}),
			description,
			readOnly,
			readOnlyContent: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ReadOnlyValue, { value: options.find((o) => o.value === current)?.label }), post] }),
			children: [/* @__PURE__ */ jsx(OptionSelect, {
				id,
				"aria-labelledby": labelIdOf(id),
				"aria-describedby": describedBy(id, void 0, description),
				options,
				value: current,
				onChange,
				placeholder: msg.t("picker.choose"),
				disabled,
				className: "h-7 w-full text-[13px]"
			}), post]
		});
	}
	return /* @__PURE__ */ jsx("div", {
		role: "alert",
		className: "rounded border border-destructive/40 px-2 py-1 text-xs text-destructive",
		children: msg.t("composite.noControl", {
			type,
			key: postName
		})
	});
}
/**
* A MODEL composite (N11): one control over several stored paths whose `read`
* and `write` are expressions, so it is part of the form's definition (JSON,
* AutoForm, server) — unlike `CompositeSwitchField`, whose functions are JSX
* only. Renders nothing while hidden (`visibleIf`) or before the model knows it.
*/
function CompositeField({ scopes, labelAddon, labelEnd, help, renderHelp, helpDisplay, ...spec }) {
	const { key, snapshot, setValue } = useModelComposite(spec, { scopes });
	const msg = useMessages();
	if (!snapshot || !snapshot.active) return null;
	return /* @__PURE__ */ jsx(CompositeControl, {
		type: spec.type,
		label: spec.label === void 0 ? void 0 : textOf(spec.label, "", msg),
		labelAddon,
		labelEnd,
		help,
		renderHelp,
		helpDisplay,
		description: spec.description === void 0 ? void 0 : textOf(spec.description, "", msg),
		value: snapshot.value,
		onChange: setValue,
		disabled: snapshot.disabled,
		readOnly: snapshot.readOnly,
		postName: key,
		props: spec.props
	});
}
//#endregion
export { COMPOSITE_CONTROLS, CompositeControl, CompositeField, CompositeSwitchField, useCompositeValue };
