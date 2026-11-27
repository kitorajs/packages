"use client";
import { chipKeyCommand } from "../../core/listbox.js";
import { isElementNode } from "../../dom/node-type.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { useItemRegistry, useRegisteredItem } from "../useItemRegistry.js";
import { ComboboxChipContext, ComboboxChipsContext, useComboboxContext } from "./context.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/combobox/chips.tsx
/** A container for the chips of a multiple combobox. Renders a `<div>` (a `role="toolbar"` while it holds chips). */
function ComboboxChips(componentProps) {
	const { ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Chips");
	const registry = useItemRegistry();
	const hasChips = combobox.multiple && Array.isArray(combobox.value) && combobox.value.length > 0;
	const contextValue = React.useMemo(() => ({ registry }), [registry]);
	const element = useRenderElement("div", componentProps, {
		ref: [ref, combobox.chipsContainerRef],
		props: [
			hasChips ? { role: "toolbar" } : {},
			{ onMouseDown(event) {
				if (combobox.readOnly) return;
				const target = isElementNode(event.target) ? event.target : null;
				if (target !== event.currentTarget && target?.closest("button, a[href], input, select, textarea, [role='button']") != null) return;
				event.preventDefault();
				if (combobox.disabled) return;
				combobox.inputRef.current?.focus();
				if (combobox.openOnInputClick) combobox.setOpen(true, createChangeEventDetails("input-press", event.nativeEvent, event.currentTarget));
			} },
			omitRenderProps(rest)
		]
	});
	return /* @__PURE__ */ jsx(ComboboxChipsContext.Provider, {
		value: contextValue,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ComboboxChips.displayName = "ComboboxChips";
/** An individual chip that represents a value in a multiple combobox. Renders a `<div>`. */
function ComboboxChip(componentProps) {
	const { ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Chip");
	const chips = React.useContext(ComboboxChipsContext);
	if (!chips) throw new Error("kitora: <Combobox.Chip> must be used within <Combobox.Chips>.");
	const direction = useDirection();
	const { ref: registeredRef, index } = useRegisteredItem(chips.registry);
	const { disabled, readOnly } = combobox;
	const element = useRenderElement("div", componentProps, {
		ref: [ref, registeredRef],
		state: { disabled },
		props: [{
			tabIndex: -1,
			"aria-disabled": disabled || void 0,
			"aria-readonly": readOnly || void 0,
			onKeyDown(event) {
				if (disabled || readOnly) return;
				const command = chipKeyCommand(event, {
					dir: direction === "rtl" ? "rtl" : "ltr",
					index,
					count: chips.registry.getElements().length
				});
				if (!command) return;
				const focusInput = () => combobox.inputRef.current?.focus();
				switch (command.kind) {
					case "focus": {
						event.preventDefault();
						const next = command.index === null ? void 0 : chips.registry.getElements()[command.index];
						if (next) next.focus();
						else focusInput();
						return;
					}
					case "remove": {
						event.preventDefault();
						event.stopPropagation();
						const current = Array.isArray(combobox.value) ? combobox.value : [];
						combobox.list.highlightIndex(null, { reason: "keyboard" });
						flushSync(() => combobox.setSelectedValue(current.filter((_, i) => i !== index), createChangeEventDetails("none", event.nativeEvent)));
						const next = command.next === null ? void 0 : chips.registry.getElements()[command.next];
						if (next) next.focus();
						else focusInput();
						return;
					}
					case "open":
						event.preventDefault();
						event.stopPropagation();
						combobox.setOpen(true, createChangeEventDetails("list-navigation", event.nativeEvent));
						focusInput();
						return;
					case "to-input":
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							event.stopPropagation();
						}
						focusInput();
						return;
					default: return;
				}
			}
		}, omitRenderProps(rest)]
	});
	const contextValue = React.useMemo(() => ({ index }), [index]);
	return /* @__PURE__ */ jsx(ComboboxChipContext.Provider, {
		value: contextValue,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ComboboxChip.displayName = "ComboboxChip";
/** A button that removes its chip. Renders a `<button>`. */
function ComboboxChipRemove(componentProps) {
	const { disabled: disabledProp = false, nativeButton = true, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.ChipRemove");
	const chip = React.useContext(ComboboxChipContext);
	if (!chip) throw new Error("kitora: <Combobox.ChipRemove> must be used within <Combobox.Chip>.");
	const { index } = chip;
	const disabled = combobox.disabled || disabledProp;
	const { getButtonProps, buttonRef } = useButton({
		native: nativeButton,
		disabled: disabled || combobox.readOnly,
		focusableWhenDisabled: true
	});
	const removeChip = (event) => {
		const details = createChangeEventDetails("chip-remove-press", event.nativeEvent);
		const current = Array.isArray(combobox.value) ? combobox.value : [];
		const removed = current[index];
		const active = combobox.list.activeIndexRef.current;
		if (active !== null && removed !== void 0 && combobox.valueAt(active) === removed) combobox.list.highlightIndex(null, { reason: combobox.keyboardActive.current ? "keyboard" : "pointer" });
		combobox.setSelectedValue(current.filter((_, i) => i !== index), details);
		combobox.inputRef.current?.focus();
		return details;
	};
	return useRenderElement("button", componentProps, {
		ref: [ref, buttonRef],
		state: { disabled },
		props: [
			{
				tabIndex: -1,
				onMouseDown(event) {
					event.preventDefault();
				},
				onClick(event) {
					if (disabled || combobox.readOnly) return;
					if (!removeChip(event).isPropagationAllowed) event.stopPropagation();
				},
				onKeyDown(event) {
					if (disabled || combobox.readOnly) return;
					if (event.key === "Enter" || event.key === " ") {
						if (!removeChip(event).isPropagationAllowed) {
							event.preventDefault();
							event.stopPropagation();
						}
					}
				}
			},
			omitRenderProps(rest),
			((external) => getButtonProps(external))
		]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxChipRemove.displayName = "ComboboxChipRemove";
//#endregion
export { ComboboxChip, ComboboxChipRemove, ComboboxChips };
