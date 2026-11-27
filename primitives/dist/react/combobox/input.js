"use client";
import { isTypeaheadKey } from "../../core/roving/nav.js";
import { chipInputKeyCommand, hasNullItemLabel, isValueSelected, listboxInputKeyCommand, resolveMultipleLabels, resolveSelectedLabel, stringifyAsLabel } from "../../core/listbox.js";
import { isElementNode } from "../../dom/node-type.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { useDirection } from "../direction.js";
import { fieldValidityMapping, useFieldRootContext } from "../field/context.js";
import { useId as useId$1 } from "../useId.js";
import { useLabel, useLabelableContext } from "../field/labelable.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { pressableTriggerOpenStateMapping } from "../state-mappings.js";
import { ComboboxChipsContext, ComboboxInPositionerContext, useComboboxContext } from "./context.js";
import { ComboboxDismissButton } from "./popup.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/combobox/input.tsx
/** A release this close to the trigger's box (px) is still on the trigger. */
const TRIGGER_RELEASE_SLOP = 2;
/** A touch press waits this long before it opens the popup, so the on-screen keyboard has settled and the popup does not flip. */
const TOUCH_OPEN_DELAY_MS = 100;
/** Items per row of a grid list: the most items any `role="row"` holds (the rows are the `Combobox.Row`s the items sit in). */
function gridColumns(items) {
	const counts = /* @__PURE__ */ new Map();
	for (const item of items) {
		const row = item.closest("[role=row]");
		counts.set(row, (counts.get(row) ?? 0) + 1);
	}
	return Math.max(1, ...counts.values());
}
const TRIGGER_MAPPING = {
	...pressableTriggerOpenStateMapping,
	...fieldValidityMapping,
	popupSide: (side) => side ? { "data-popup-side": side } : null,
	listEmpty: (empty) => empty ? { "data-list-empty": "" } : null
};
function interactive(element) {
	return element?.closest("button, a[href], input, select, textarea, [role='button'], [contenteditable='true']") != null;
}
/** A press on the group or the chips box (not on a control in it) focuses the input and, if the combobox allows it, opens the popup. */
function pressInput(event, combobox, shouldIgnoreTarget) {
	if (combobox.readOnly) return;
	const target = isElementNode(event.target) ? event.target : null;
	if (target !== event.currentTarget && (shouldIgnoreTarget?.(target) || interactive(target))) return;
	event.preventDefault();
	if (combobox.disabled) return;
	combobox.inputRef.current?.focus();
	if (combobox.openOnInputClick) combobox.setOpen(true, createChangeEventDetails("input-press", event.nativeEvent, event.currentTarget));
}
/** An accessible label that is automatically associated with the combobox trigger (when the input is in the popup). Renders a `<div>`. */
function ComboboxLabel(props) {
	const { ref, id: _ignored, ...rest } = props;
	const combobox = useComboboxContext("Combobox.Label");
	const field = useFieldRootContext();
	const labelProps = useLabel({
		id: combobox.id ? `${combobox.id}-label` : void 0,
		fallbackControlId: combobox.triggerElement?.id ?? (combobox.inputInsidePopup ? combobox.id : void 0),
		setLabelId: combobox.setLabelId
	});
	return useRenderElement("div", props, {
		ref,
		state: field.state,
		props: [labelProps, omitRenderProps(rest)],
		stateAttributesMapping: fieldValidityMapping
	});
}
if (process.env.NODE_ENV !== "production") ComboboxLabel.displayName = "ComboboxLabel";
/** The chosen value as text, for a combobox that shows it outside the input (a trigger). Renders no element of its own. */
function ComboboxValue(props) {
	const { children: childrenProp, placeholder } = props;
	const { value, items, itemToStringLabel, multiple, hasSelectedValue } = useComboboxContext("Combobox.Value");
	const nullLabel = !hasSelectedValue && placeholder != null && childrenProp == null && hasNullItemLabel(items);
	let children = null;
	if (typeof childrenProp === "function") children = childrenProp(value);
	else if (childrenProp != null) children = childrenProp;
	else if (!hasSelectedValue && placeholder != null && !nullLabel) children = placeholder;
	else if (multiple && Array.isArray(value)) children = joinLabels(resolveMultipleLabels(value, items, itemToStringLabel));
	else children = resolveSelectedLabel(value, items, itemToStringLabel);
	return /* @__PURE__ */ jsx(React.Fragment, { children });
}
if (process.env.NODE_ENV !== "production") ComboboxValue.displayName = "ComboboxValue";
function joinLabels(labels) {
	return labels.flatMap((label, index) => index === 0 ? [/* @__PURE__ */ jsx(React.Fragment, { children: label }, index)] : [", ", /* @__PURE__ */ jsx(React.Fragment, { children: label }, index)]);
}
/** A text input to search for items in the list. Renders an `<input>` with `role="combobox"`. */
function ComboboxInput(componentProps) {
	const { disabled: disabledProp = false, id: idProp, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Input");
	const { root, list } = combobox;
	const field = useFieldRootContext();
	const { labelId: fieldLabelId } = useLabelableContext();
	const chips = React.useContext(ComboboxChipsContext);
	const inPositioner = React.useContext(ComboboxInPositionerContext);
	const direction = useDirection();
	const insidePopup = inPositioner || combobox.inline;
	const disabled = field.disabled || combobox.disabled || disabledProp;
	const { readOnly, required, selectionMode, multiple, inputValue, value, open } = {
		...combobox,
		open: root.open
	};
	const id = useId$1(idProp ?? (!insidePopup ? combobox.id : void 0));
	const [composing, setComposing] = React.useState(null);
	const isComposing = React.useRef(false);
	const lastActiveIndex = React.useRef(null);
	const shouldRestoreActiveIndex = React.useRef(false);
	const touchTimer = React.useRef(void 0);
	React.useEffect(() => () => clearTimeout(touchTimer.current), []);
	const { setInputElement, setInputInsidePopup, setInputValue } = combobox;
	const setInput = useStableCallback((element) => {
		if (element) {
			setInputInsidePopup(insidePopup);
			if (insidePopup && !combobox.hasInputValue) setInputValue("", createChangeEventDetails("none"));
		}
		setInputElement(element);
	});
	const listEmpty = combobox.flatFilteredItems.length === 0;
	const popupSide = root.mounted && root.positionerElement ? combobox.popupSide : null;
	const state = {
		...inPositioner ? DEFAULT_STATE : field.state,
		open,
		disabled,
		readOnly,
		popupSide,
		listEmpty
	};
	const active = (open || combobox.inline) && list.highlighted !== null ? list.highlighted.id || void 0 : void 0;
	const highlightOnOpen = selectionMode === "none" && !combobox.autoHighlight ? "none" : "auto";
	const rtl = direction === "rtl";
	const chipsCount = () => chips?.registry.getElements().length ?? 0;
	const focusChip = (index) => chips?.registry.getElements()[index]?.focus();
	const handleKeyDown = (event) => {
		if (disabled || readOnly) return;
		combobox.keyboardActive.current = true;
		if (open) combobox.escapeFromReact(event);
		if (event.ctrlKey || event.metaKey || event.shiftKey && event.key !== "Tab") return;
		const input = event.currentTarget;
		if (combobox.inline && event.key === "Escape" && !event.altKey) {
			const details = createChangeEventDetails("escape-key", event.nativeEvent);
			if (input.value !== "") {
				combobox.setInputValue("", details);
				list.highlightIndex(null, { reason: "none" });
				return;
			}
			if (!(multiple && Array.isArray(value) ? value.length === 0 : value === null)) combobox.setSelectedValue(multiple ? [] : null, details);
			return;
		}
		if (!root.mounted && event.key === "Escape" && !event.altKey) {
			const cleared = multiple && Array.isArray(value) ? value.length === 0 : value === null;
			const details = createChangeEventDetails("escape-key", event.nativeEvent);
			combobox.setInputValue("", details);
			combobox.setSelectedValue(multiple ? [] : null, details);
			if (!cleared && !details.isPropagationAllowed) event.stopPropagation();
			return;
		}
		if (chips && Array.isArray(value)) {
			const command = chipInputKeyCommand(event, {
				dir: rtl ? "rtl" : "ltr",
				chipCount: chipsCount(),
				caretAtStart: (input.selectionStart ?? 0) === 0 && (input.selectionEnd ?? 0) === 0,
				empty: input.value === ""
			});
			if (command?.kind === "focus-chip") {
				event.preventDefault();
				focusChip(command.index);
				return;
			}
			if (command?.kind === "remove-last") {
				const rendered = chipsCount();
				const removal = rendered > 0 ? rendered - 1 : value.length - 1;
				list.highlightIndex(null, { reason: "keyboard" });
				combobox.setSelectedValue(value.filter((_, index) => index !== removal), createChangeEventDetails("none", event.nativeEvent));
				event.preventDefault();
				return;
			}
		}
		if (event.nativeEvent.isComposing || event.which === 229) return;
		if (combobox.homeEndKeys && (open || combobox.inline) && !event.altKey && (event.key === "Home" || event.key === "End")) {
			event.preventDefault();
			list.move(event.key === "Home" ? "first" : "last", { reason: "keyboard" });
			return;
		}
		const command = listboxInputKeyCommand(event, {
			dir: rtl ? "rtl" : "ltr",
			open: open || combobox.inline,
			highlighted: list.activeIndexRef.current !== null,
			highlightOnOpen,
			hasSelected: combobox.hasSelectedValue,
			grid: combobox.grid
		});
		if (!command) return;
		switch (command.kind) {
			case "open":
				event.preventDefault();
				event.stopPropagation();
				combobox.pendingOpenFocus.current = command.focus === "none" ? null : command.focus;
				combobox.setOpen(true, createChangeEventDetails("list-navigation", event.nativeEvent, input));
				return;
			case "move":
				event.preventDefault();
				list.move(command.move, {
					loopThroughNone: combobox.loopFocus && !combobox.autoHighlight,
					loop: combobox.loopFocus && Boolean(combobox.autoHighlight),
					reason: "keyboard",
					columns: combobox.grid ? gridColumns(list.registry.getElements()) : void 0
				});
				return;
			case "choose": {
				event.preventDefault();
				event.stopPropagation();
				const index = list.activeIndexRef.current;
				if (index === null) return;
				const element = list.elementAt(index);
				combobox.selectionEvent.current = event.nativeEvent;
				if (element) element.click();
				else if (combobox.hasItems) combobox.handleSelection(event.nativeEvent, combobox.valueAt(index));
				combobox.selectionEvent.current = null;
				return;
			}
			case "close":
				if (combobox.inline) return;
				combobox.setOpen(false, createChangeEventDetails("none", event.nativeEvent));
				return;
			default: return;
		}
	};
	const element = useRenderElement("input", componentProps, {
		state,
		ref: [ref, setInput],
		props: [{
			type: "text",
			role: "combobox",
			autoComplete: "off",
			spellCheck: false,
			autoCorrect: "off",
			autoCapitalize: "none",
			"aria-expanded": combobox.inline || open ? "true" : "false",
			"aria-haspopup": combobox.inline ? void 0 : combobox.grid ? "grid" : "listbox",
			"aria-controls": open || combobox.inline ? combobox.listId : void 0,
			"aria-autocomplete": combobox.autoComplete,
			"aria-activedescendant": active,
			"aria-readonly": readOnly || void 0,
			"aria-required": required || void 0,
			"aria-labelledby": fieldLabelId,
			value: componentProps.value ?? composing ?? inputValue,
			disabled,
			readOnly,
			required: selectionMode === "none" ? required : void 0,
			form: combobox.form,
			...selectionMode === "none" && combobox.name ? { name: combobox.name } : null,
			id,
			onFocus() {
				field.setFocused(true);
				if (!combobox.inline || !shouldRestoreActiveIndex.current) return;
				shouldRestoreActiveIndex.current = false;
				const next = lastActiveIndex.current;
				if (next != null) list.highlightIndex(next, { reason: "none" });
			},
			onBlur() {
				field.setTouched(true);
				field.setFocused(false);
				const index = list.activeIndexRef.current;
				if (combobox.inline && index !== null && combobox.autoHighlight !== "always") {
					lastActiveIndex.current = index;
					shouldRestoreActiveIndex.current = true;
					list.highlightIndex(null, { reason: "none" });
				}
				if (field.validationMode === "onBlur") field.validation.commit(selectionMode === "none" ? inputValue : value);
			},
			onCompositionStart(event) {
				isComposing.current = true;
				setComposing(event.currentTarget.value);
			},
			onCompositionEnd(event) {
				isComposing.current = false;
				setComposing(null);
				combobox.setInputValue(event.currentTarget.value, createChangeEventDetails("input-change", event.nativeEvent));
			},
			onChange(event) {
				const native = event.nativeEvent;
				const autofill = !native.inputType || native.inputType === "insertReplacementText";
				const opensOnInput = isComposing.current || !autofill;
				const next = event.currentTarget.value;
				const reasonKeyboard = combobox.keyboardActive.current ? "keyboard" : "pointer";
				if (isComposing.current) {
					setComposing(next);
					if (next === "" && !combobox.openOnInputClick && !combobox.inputInsidePopup) combobox.setOpen(false, createChangeEventDetails("input-clear", native));
					const trimmed = next.trim();
					const keepHighlight = Boolean(combobox.autoHighlight) && trimmed !== "";
					if (!readOnly && !disabled && trimmed && opensOnInput) {
						combobox.setOpen(true, createChangeEventDetails("input-change", native));
						if (!combobox.autoHighlight) list.highlightIndex(null, { reason: reasonKeyboard });
					}
					if (open && list.activeIndexRef.current !== null && !keepHighlight) list.highlightIndex(null, { reason: reasonKeyboard });
					return;
				}
				combobox.setInputValue(next, createChangeEventDetails("input-change", native));
				const clearDetails = createChangeEventDetails("input-clear", native);
				if (next === "" && !combobox.inputInsidePopup) {
					if (selectionMode === "single") combobox.setSelectedValue(null, clearDetails);
					if (!combobox.openOnInputClick) combobox.setOpen(false, clearDetails);
				}
				if (!readOnly && !disabled && next.trim() && opensOnInput) {
					combobox.setOpen(true, createChangeEventDetails("input-change", native));
					if (!combobox.autoHighlight) list.highlightIndex(null, { reason: reasonKeyboard });
				}
				if (open && list.activeIndexRef.current !== null && !combobox.autoHighlight) list.highlightIndex(null, { reason: reasonKeyboard });
			},
			onKeyDown: handleKeyDown,
			onPointerMove() {
				combobox.keyboardActive.current = false;
			},
			onPointerDown(event) {
				combobox.keyboardActive.current = false;
				root.pointerTypeRef.current = event.pointerType;
			},
			onMouseDown(event) {
				if (!combobox.openOnInputClick || readOnly || disabled || event.button !== 0 || insidePopup) return;
				const details = createChangeEventDetails("input-press", event.nativeEvent, event.currentTarget);
				if (root.pointerTypeRef.current === "touch") {
					clearTimeout(touchTimer.current);
					touchTimer.current = setTimeout(() => combobox.setOpen(true, details), TOUCH_OPEN_DELAY_MS);
				} else combobox.setOpen(true, details);
			}
		}, inPositioner ? omitRenderProps(rest) : field.validation.getValidationProps(omitRenderProps(rest))],
		stateAttributesMapping: TRIGGER_MAPPING
	});
	return /* @__PURE__ */ jsxs(React.Fragment, { children: [insidePopup ? null : /* @__PURE__ */ jsx(ComboboxDismissButton, {}), element] });
}
if (process.env.NODE_ENV !== "production") ComboboxInput.displayName = "ComboboxInput";
const DEFAULT_STATE = {
	disabled: false,
	valid: null,
	touched: false,
	dirty: false,
	filled: false,
	focused: false
};
/** A wrapper for the input and its buttons and chips; a press on it focuses the input. Renders a `<div>`. */
function ComboboxInputGroup(componentProps) {
	const { ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.InputGroup");
	const field = useFieldRootContext();
	const { root } = combobox;
	const popupSide = root.mounted && root.positionerElement ? combobox.popupSide : null;
	const state = {
		...field.state,
		open: root.open,
		disabled: combobox.disabled,
		readOnly: combobox.readOnly,
		popupSide,
		listEmpty: combobox.flatFilteredItems.length === 0,
		placeholder: combobox.selectionMode === "none" ? false : !combobox.hasSelectedValue
	};
	return useRenderElement("div", componentProps, {
		ref: [ref, combobox.setInputGroupElement],
		state,
		props: [{
			role: "group",
			onMouseDown(event) {
				pressInput(event, combobox, (target) => target != null && combobox.chipsContainerRef.current?.contains(target) === true);
			}
		}, omitRenderProps(rest)],
		stateAttributesMapping: TRIGGER_MAPPING
	});
}
if (process.env.NODE_ENV !== "production") ComboboxInputGroup.displayName = "ComboboxInputGroup";
/** The item a typed character chooses on a closed combobox with its input in the popup: the visible items, labelled. */
function closedChoice(combobox, key) {
	const registered = combobox.registry.getEntries();
	const source = combobox.hasItems ? combobox.flatFilteredItems.map((item) => ({
		value: item,
		label: stringifyAsLabel(item, combobox.itemToStringLabel)
	})) : registered.map((entry) => ({
		value: entry.meta.value,
		label: entry.meta.label ?? entry.element.textContent ?? ""
	}));
	if (source.length === 0) return null;
	const current = source.findIndex((entry) => combobox.hasSelectedValue && isValueSelected(combobox.value, entry.value, {
		multiple: false,
		equal: combobox.equal
	}));
	const next = combobox.list.typeahead.current.next(key, current, {
		count: source.length,
		disabled: "focusable",
		labelAt: (index) => source[index]?.label ?? ""
	});
	const hit = next === null ? void 0 : source[next];
	return hit ? { value: hit.value } : null;
}
/** A button that opens the popup (and, with the input inside the popup, is the combobox itself). Renders a `<button>`. */
function ComboboxTrigger(componentProps) {
	const { disabled: disabledProp = false, nativeButton = true, id: idProp, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Trigger");
	const { root, list } = combobox;
	const field = useFieldRootContext();
	const { labelId: fieldLabelId } = useLabelableContext();
	const disabled = field.disabled || combobox.disabled || disabledProp;
	const { inputInsidePopup, readOnly, setTriggerElement } = combobox;
	const open = root.open;
	const id = inputInsidePopup ? idProp ?? combobox.id : idProp;
	const labelledBy = fieldLabelId ?? combobox.labelId;
	const pointerType = React.useRef("");
	const popupSide = root.mounted && root.positionerElement ? combobox.popupSide : null;
	const { getButtonProps, buttonRef } = useButton({
		native: nativeButton,
		disabled
	});
	const state = {
		...field.state,
		open,
		disabled,
		popupSide,
		listEmpty: combobox.flatFilteredItems.length === 0,
		placeholder: combobox.selectionMode === "none" ? false : !combobox.hasSelectedValue
	};
	const release = React.useRef(null);
	React.useEffect(() => () => release.current?.(), []);
	const latest = React.useRef({ combobox });
	useIsoLayoutEffect(() => {
		latest.current = { combobox };
	});
	const toggle = (event) => {
		const details = createChangeEventDetails("trigger-press", event.nativeEvent, event.currentTarget);
		combobox.setOpen(!root.open, details);
	};
	const watchRelease = (trigger) => {
		release.current?.();
		const doc = trigger.ownerDocument;
		const onMouseUp = (mouseEvent) => {
			release.current = null;
			const target = mouseEvent.target;
			if (!isElementNode(target)) return;
			const current = latest.current.combobox;
			if (trigger.contains(target) || current.root.positionerElement?.contains(target) || current.listElement?.contains(target)) return;
			const box = trigger.getBoundingClientRect();
			if (mouseEvent.clientX >= box.left - TRIGGER_RELEASE_SLOP && mouseEvent.clientX <= box.right + TRIGGER_RELEASE_SLOP && mouseEvent.clientY >= box.top - TRIGGER_RELEASE_SLOP && mouseEvent.clientY <= box.bottom + TRIGGER_RELEASE_SLOP) return;
			current.setOpen(false, createChangeEventDetails("cancel-open", mouseEvent));
		};
		const timer = setTimeout(() => doc.addEventListener("mouseup", onMouseUp, { once: true }), 0);
		release.current = () => {
			clearTimeout(timer);
			doc.removeEventListener("mouseup", onMouseUp);
		};
	};
	return useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			buttonRef,
			setTriggerElement
		],
		props: [
			{
				id,
				tabIndex: inputInsidePopup ? 0 : -1,
				role: inputInsidePopup ? "combobox" : void 0,
				"aria-expanded": open ? "true" : "false",
				"aria-haspopup": inputInsidePopup ? "dialog" : "listbox",
				"aria-controls": open ? combobox.listId : void 0,
				"aria-required": inputInsidePopup ? combobox.required || void 0 : void 0,
				"aria-labelledby": labelledBy,
				onPointerDown(event) {
					pointerType.current = event.pointerType;
					root.pointerTypeRef.current = event.pointerType;
				},
				onPointerEnter(event) {
					pointerType.current = event.pointerType;
				},
				onFocus() {
					field.setFocused(true);
				},
				onBlur(event) {
					const next = event.relatedTarget;
					if (isElementNode(next) && root.positionerElement?.contains(next)) return;
					field.setTouched(true);
					field.setFocused(false);
					if (field.validationMode === "onBlur") field.validation.commit(combobox.selectionMode === "none" ? combobox.inputValue : combobox.value);
				},
				onMouseDown(event) {
					if (disabled || readOnly || event.button !== 0) return;
					if (pointerType.current !== "touch") {
						combobox.inputRef.current?.focus();
						if (!inputInsidePopup) event.preventDefault();
					}
					const wasOpen = root.open;
					toggle(event);
					if (!wasOpen && inputInsidePopup) watchRelease(event.currentTarget);
				},
				onClick(event) {
					if (disabled || readOnly || event.detail !== 0) return;
					toggle(event);
				},
				onKeyDown(event) {
					if (disabled || readOnly) return;
					if (event.key === "ArrowDown" || event.key === "ArrowUp") {
						event.preventDefault();
						event.stopPropagation();
						combobox.pendingOpenFocus.current = event.key === "ArrowUp" ? "last" : "first";
						combobox.setOpen(true, createChangeEventDetails("list-navigation", event.nativeEvent, event.currentTarget));
						combobox.inputRef.current?.focus();
						return;
					}
					if (!open && combobox.single && isTypeaheadKey(event, list.typeahead.current.buffer())) {
						const choice = closedChoice(combobox, event.key);
						if (event.key === " ") event.preventDefault();
						if (choice) combobox.setSelectedValue(choice.value, createChangeEventDetails("none", event.nativeEvent, event.currentTarget));
					}
				}
			},
			field.validation.getValidationProps(omitRenderProps(rest)),
			((external) => getButtonProps(external))
		],
		stateAttributesMapping: TRIGGER_MAPPING
	});
}
if (process.env.NODE_ENV !== "production") ComboboxTrigger.displayName = "ComboboxTrigger";
/** An icon that indicates that the trigger button opens the popup. Renders a `<span>`. */
function ComboboxIcon(componentProps) {
	const { ref, ...rest } = componentProps;
	return useRenderElement("span", componentProps, {
		ref,
		props: [{
			"aria-hidden": true,
			children: "▼"
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxIcon.displayName = "ComboboxIcon";
const CLEAR_MAPPING = {
	...transitionStatusMapping,
	open: (open) => open ? { "data-popup-open": "" } : null
};
/** Clears the value (and the text) when pressed. Renders a `<button>`, shown while there is something to clear. */
function ComboboxClear(componentProps) {
	const { disabled: disabledProp = false, nativeButton = true, keepMounted = false, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Clear");
	const field = useFieldRootContext();
	const { selectionMode, readOnly, root, list } = combobox;
	const visible = selectionMode === "none" ? combobox.inputValue !== "" : selectionMode === "single" ? combobox.value != null : combobox.hasSelectedValue;
	const disabled = field.disabled || combobox.disabled || disabledProp;
	const { getButtonProps, buttonRef } = useButton({
		native: nativeButton,
		disabled
	});
	const presence = usePresence(visible);
	const state = {
		disabled,
		open: root.open,
		transitionStatus: transitionStatusOfPresence(presence.state)
	};
	return useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			buttonRef,
			combobox.clearRef,
			presence.ref
		],
		props: [
			{
				tabIndex: -1,
				children: "x",
				onMouseDown(event) {
					event.preventDefault();
				},
				onClick(event) {
					if (disabled || readOnly) return;
					const reason = combobox.keyboardActive.current ? "keyboard" : "pointer";
					combobox.setInputValue("", createChangeEventDetails("clear-press", event.nativeEvent));
					if (selectionMode !== "none") combobox.setSelectedValue(Array.isArray(combobox.value) ? [] : null, createChangeEventDetails("clear-press", event.nativeEvent));
					list.highlightIndex(null, { reason });
					combobox.inputRef.current?.focus();
				}
			},
			omitRenderProps(rest),
			((external) => getButtonProps(external))
		],
		stateAttributesMapping: CLEAR_MAPPING,
		enabled: keepMounted || visible || presence.mounted
	});
}
if (process.env.NODE_ENV !== "production") ComboboxClear.displayName = "ComboboxClear";
//#endregion
export { ComboboxClear, ComboboxIcon, ComboboxInput, ComboboxInputGroup, ComboboxLabel, ComboboxTrigger, ComboboxValue };
