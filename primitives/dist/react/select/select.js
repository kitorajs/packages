"use client";
import { isTypeaheadKey } from "../../core/roving/nav.js";
import { maxScrollOffset, normalizeScrollOffset } from "../../core/scroll-area.js";
import { defaultItemEquality, flattenListboxItems, hasNullItemLabel, hasSelectedValue, isValueSelected, listboxFocusOnOpen, listboxKeyCommand, listboxTriggerKey, pickValue, releaseChooses, resolveMultipleLabels, resolveSelectedLabel, stringifyAsLabel, stringifyAsValue } from "../../core/listbox.js";
import { scrollArrowTarget, scrollArrowVisibility } from "../../core/select.js";
import { isElementNode } from "../../dom/node-type.js";
import { dismissNewestTransientPopup, hasTransientPopup } from "../../dom/transient-popups.js";
import { alignSelectPopup, captureSelectPositionerStyles, growAlignedSelect, restoreSelectPositionerStyles } from "../../dom/select-align.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider, useDismissLayer } from "../dismiss-layer.js";
import { useFocusTrap } from "../focus-trap.js";
import { usePresence } from "../presence.js";
import { useScrollLock } from "../scroll-lock.js";
import { useMergedRefs } from "../useMergedRefs.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { useDirection } from "../direction.js";
import { fieldValidityMapping, useFieldRootContext, useFormContext } from "../field/context.js";
import { useId as useId$1 } from "../useId.js";
import { useLabel, useLabelableContext, useLabelableId } from "../field/labelable.js";
import { useRegisterFieldControl } from "../field/register-control.js";
import { createChangeEventDetails, createGenericEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { useControlled } from "../useControlled.js";
import { visuallyHidden, visuallyHiddenInput } from "../visuallyHidden.js";
import { useValueChanged } from "../useValueChanged.js";
import { Shield } from "../shield.js";
import { resolveFinalFocus } from "../focus-props.js";
import { pressableTriggerOpenStateMapping, triggerOpenStateMapping } from "../state-mappings.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupBackdrop } from "../popup/backdrop.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { PopupRootProvider, usePopupRoot } from "../popup/root.js";
import { useListboxHighlight } from "../useListboxHighlight.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/select/select.tsx
const SelectContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") SelectContext.displayName = "SelectContext";
function useSelectContext(part) {
	const value = React.useContext(SelectContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Select.Root>.`);
	return value;
}
const SelectPositionerContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") SelectPositionerContext.displayName = "SelectPositionerContext";
function useSelectPositionerContext(part) {
	const value = React.useContext(SelectPositionerContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Select.Positioner>.`);
	return value;
}
const EMPTY_VALUES = [];
/** The `Select.ItemText` of the selected item (the last selected one of a multiple select), or null. */
function selectedTextOf(select) {
	if (!select.hasSelectedItem) return null;
	const selected = select.multiple && Array.isArray(select.value) ? select.value[select.value.length - 1] : select.value;
	return select.registry.getEntries().find((entry) => isValueSelected(selected, entry.meta.value, {
		multiple: false,
		equal: select.equal
	}))?.meta.text.current ?? null;
}
/** The text typeahead matches for an `items` entry: its label when that is text, else the value as `itemToStringLabel` names it. */
function itemLabelText(entry, itemToStringLabel) {
	if (!entry) return "";
	return typeof entry.label === "string" || typeof entry.label === "number" ? String(entry.label) : stringifyAsLabel(entry.value, itemToStringLabel);
}
/**
* Where a virtualized popup's highlight starts (the listbox model's choice, over `items`): the item is highlighted by index, so the host scrolls it into
* view; it takes focus now when it is mounted, else the popup holds focus until it mounts (`useListboxHighlight` moves focus onto it then).
*/
function initialVirtualFocus(select, openMethod, popup) {
	const flat = select.flatItems;
	const selected = select.multiple && Array.isArray(select.value) ? select.value.slice(-1) : select.value;
	const selectedIndex = select.hasSelectedItem ? flat.findIndex((entry) => isValueSelected(selected, entry.value, {
		multiple: select.multiple,
		equal: select.equal
	})) : -1;
	const key = select.pendingKey.current;
	select.pendingKey.current = null;
	const wanted = listboxFocusOnOpen({
		hasSelected: selectedIndex >= 0,
		key,
		method: openMethod
	});
	const index = wanted === "selected" ? selectedIndex : wanted === "first" ? 0 : wanted === "last" ? flat.length - 1 : -1;
	if (index < 0 || index >= flat.length) return popup ?? true;
	select.highlightIndex(index, {
		focus: false,
		scroll: true
	});
	return select.highlightedRef.current ?? popup ?? true;
}
/** The items a closed select knows without its popup mounted: what `items` says. */
function itemsAsEntries(items) {
	if (!items) return EMPTY_VALUES;
	if (Array.isArray(items)) return flattenListboxItems(items);
	return Object.entries(items).map(([value, label]) => ({
		value,
		label
	}));
}
/** Groups all parts of the select. Doesn't render its own HTML element (a hidden input beside its children submits the value). */
function SelectRoot(props) {
	const { id, value: valueProp, defaultValue = null, onValueChange, open: openProp, defaultOpen = false, onOpenChange, name: nameProp, form, autoComplete, disabled: disabledProp = false, readOnly = false, required = false, modal = true, actionsRef, inputRef, onOpenChangeComplete, items, multiple = false, itemToStringLabel, itemToStringValue, isItemEqualToValue = defaultItemEquality, highlightItemOnHover = true, virtualized = false, onItemHighlighted, children } = props;
	const { clearErrors } = useFormContext();
	const { setDirty, setTouched, setFocused, shouldValidateOnChange, validityData, setFilled, name: fieldName, disabled: fieldDisabled, validation, validationMode } = useFieldRootContext();
	const generatedId = useLabelableId({ id }) ?? void 0;
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const equal = isItemEqualToValue;
	const [value, setValueUnwrapped] = useControlled({
		controlled: valueProp,
		default: multiple ? defaultValue ?? EMPTY_VALUES : defaultValue,
		name: "Select",
		state: "value"
	});
	const selectedAny = hasSelectedValue(value, multiple, itemToStringValue);
	const selectedItem = selectedAny || !multiple && value == null && hasNullItemLabel(items);
	const handleOpenChange = useStableCallback((next, details) => {
		onOpenChange?.(next, details);
		if (details.isCanceled) return;
		if (!next && actionsRef) details.preventUnmountOnClose();
		if (!next && (details.reason === "focus-out" || details.reason === "outside-press")) {
			setTouched(true);
			setFocused(false);
			if (validationMode === "onBlur") validation.commit(latestValue.current);
		}
	});
	const root = usePopupRoot({
		kind: "select",
		open: openProp,
		defaultOpen,
		onOpenChange: handleOpenChange,
		onOpenChangeComplete,
		disabled,
		actionsRef
	});
	const latest = React.useRef(root);
	const latestValue = React.useRef(value);
	useIsoLayoutEffect(() => {
		latest.current = root;
		latestValue.current = value;
	});
	const pendingKey = React.useRef(null);
	const openedAt = React.useRef(0);
	const triggerRef = React.useRef(null);
	const layout = React.useRef({
		alignActive: false,
		reachedMax: false,
		placed: false
	});
	const [labelId, setLabelId] = React.useState(void 0);
	const [valueElement, setValueElement] = React.useState(null);
	const [listElement, setListElement] = React.useState(null);
	const listElementRef = React.useRef(null);
	const setListElementLive = React.useCallback((element) => {
		listElementRef.current = element;
		setListElement(element);
	}, []);
	const [scrollUpVisible, setScrollUpVisible] = React.useState(false);
	const [scrollDownVisible, setScrollDownVisible] = React.useState(false);
	const [arrowCount, setArrowCount] = React.useState(0);
	/** Focus has been in the popup since it opened: only then can it leave. */
	const focusEntered = React.useRef(false);
	const markFocus = React.useCallback(() => {
		if (latest.current.open) focusEntered.current = true;
	}, []);
	const scrollerOf = React.useCallback(() => listElementRef.current ?? latest.current.popupElement, []);
	const scrollUpRef = React.useRef(0);
	const scrollDownRef = React.useRef(0);
	const flatItems = React.useMemo(() => virtualized ? itemsAsEntries(items) : EMPTY_VALUES, [virtualized, items]);
	const flatItemsRef = React.useRef(flatItems);
	flatItemsRef.current = flatItems;
	const notifyHighlight = useStableCallback(onItemHighlighted);
	const list = useListboxHighlight({
		focus: "dom",
		active: root.open,
		getScroller: scrollerOf,
		getFallbackFocus: () => latest.current.popupElement,
		getInsets: () => ({
			top: scrollUpRef.current,
			bottom: scrollDownRef.current
		}),
		getCount: virtualized ? () => flatItemsRef.current.length : void 0,
		onHighlight: (index, details) => {
			if (!onItemHighlighted) return;
			const value = index === null ? void 0 : virtualized ? flatItemsRef.current[index]?.value : details.element ? registry.getEntries().find((entry) => entry.element === details.element)?.meta.value : void 0;
			notifyHighlight(value, {
				reason: details.reason,
				event: createGenericEventDetails("none").event,
				index: index ?? -1
			});
		}
	});
	const { registry, highlighted, highlightedRef, typeahead, keyboardActive, highlightElement } = list;
	const updateScrollArrows = useStableCallback(() => {
		const scroller = scrollerOf();
		if (!scroller) return;
		const { up, down } = scrollArrowVisibility(scroller.scrollTop, scroller.scrollHeight, scroller.clientHeight);
		setScrollUpVisible((current) => current === up ? current : up);
		setScrollDownVisible((current) => current === down ? current : down);
	});
	const registerScrollArrow = React.useCallback(() => {
		setArrowCount((count) => count + 1);
		return () => setArrowCount((count) => Math.max(0, count - 1));
	}, []);
	const onScroll = useStableCallback((scroller) => {
		const { positionerElement, popupElement } = latest.current;
		const state = layout.current;
		if (!positionerElement || !popupElement || !state.placed) return;
		if (!state.reachedMax && state.alignActive) {
			if (growAlignedSelect({
				positioner: positionerElement,
				popup: popupElement,
				scroller
			})) state.reachedMax = true;
		}
		updateScrollArrows();
	});
	useIsoLayoutEffect(() => {
		if (root.open) {
			openedAt.current = typeof performance === "undefined" ? Date.now() : performance.now();
			return;
		}
		focusEntered.current = false;
		layout.current = {
			alignActive: false,
			reachedMax: false,
			placed: false
		};
		setScrollUpVisible(false);
		setScrollDownVisible(false);
	}, [root.open]);
	const highlight = highlightElement;
	const setValue = useStableCallback((next, details) => {
		onValueChange?.(next, details);
		if (details.isCanceled) return;
		setValueUnwrapped(next);
	});
	const requested = React.useRef(null);
	const setOpen = useStableCallback((next, details) => {
		if (next === (requested.current ?? latest.current.open) && details.reason !== "trigger-press") return;
		latest.current.setOpen(next, details);
		if (details.isCanceled) return;
		requested.current = next;
		queueMicrotask(() => {
			requested.current = null;
		});
	});
	const openWith = useStableCallback((details, key) => {
		pendingKey.current = key ?? null;
		setOpen(true, details);
	});
	const close = useStableCallback((details) => setOpen(false, details));
	const escapes = React.useRef(/* @__PURE__ */ new WeakSet());
	const layerRef = React.useRef(null);
	const layer = useDismissLayer({
		open: root.open,
		document: root.popupElement?.ownerDocument,
		elements: () => latest.current.regions(),
		focusOut: true,
		onDismiss: (reason, event) => {
			if (reason === "escape") {
				if (escapes.current.has(event)) return;
				escapes.current.add(event);
			}
			if (reason === "focus-out" && !focusEntered.current) {
				const from = event.relatedTarget;
				if (!isElementNode(from) || !latest.current.regions().some((region) => region.contains(from))) return;
			}
			const details = createChangeEventDetails(reason === "escape" ? "escape-key" : reason === "focus-out" ? "focus-out" : "outside-press", event);
			setOpen(false, details);
			if (reason === "escape" && !details.isPropagationAllowed) event.stopPropagation();
		}
	});
	layerRef.current = layer;
	const escapeFromReact = React.useCallback((event) => {
		const native = event.nativeEvent;
		if (event.key !== "Escape" || native.isComposing || escapes.current.has(native) || !layerRef.current?.isTop()) return;
		const doc = event.currentTarget.ownerDocument;
		if (hasTransientPopup(doc)) {
			if (dismissNewestTransientPopup(doc, native)) event.stopPropagation();
			return;
		}
		escapes.current.add(native);
		const details = createChangeEventDetails("escape-key", native);
		setOpen(false, details);
		if (!details.isPropagationAllowed) event.stopPropagation();
	}, [setOpen]);
	const fieldStringValue = React.useMemo(() => multiple && Array.isArray(value) ? value.map((v) => stringifyAsValue(v, itemToStringValue)) : stringifyAsValue(value, itemToStringValue), [
		multiple,
		value,
		itemToStringValue
	]);
	const getFieldValue = useStableCallback(() => fieldStringValue);
	useRegisterFieldControl(triggerRef, {
		id: generatedId,
		value,
		getValue: getFieldValue
	});
	useIsoLayoutEffect(() => {
		setFilled(multiple ? Array.isArray(value) && value.length > 0 : value != null);
	}, [
		multiple,
		value,
		setFilled
	]);
	useValueChanged(value, () => {
		clearErrors(name);
		setDirty(value !== validityData.initialValue);
		if (shouldValidateOnChange()) validation.commit(value);
		else validation.commit(value, true);
	});
	const listId = generatedId ? `${generatedId}-list` : void 0;
	const itemToLabel = itemToStringLabel;
	const itemToValue = itemToStringValue;
	const context = React.useMemo(() => ({
		root,
		id: generatedId,
		listId,
		labelId,
		setLabelId,
		multiple,
		disabled,
		readOnly,
		required,
		modal,
		value,
		hasSelectedValue: selectedAny,
		hasSelectedItem: selectedItem,
		items,
		itemToStringLabel: itemToLabel,
		itemToStringValue: itemToValue,
		equal,
		highlightItemOnHover,
		registry,
		highlighted,
		highlightedRef,
		highlight,
		setValue,
		openWith,
		close,
		pendingKey,
		layer,
		escapeFromReact,
		markFocus,
		typeahead,
		virtualized,
		flatItems,
		highlightIndex: list.highlightIndex,
		activeIndexRef: list.activeIndexRef,
		moveHighlight: list.move,
		typing: () => typeahead.current.buffer() !== "",
		keyboardActive,
		openedAt,
		triggerRef,
		valueElement,
		setValueElement,
		listElement,
		setListElement: setListElementLive,
		layout,
		scrollUpVisible,
		scrollDownVisible,
		hasScrollArrows: arrowCount > 0,
		registerScrollArrow,
		updateScrollArrows,
		onScroll,
		scrollerOf,
		onOpenChangeComplete
	}), [
		root,
		generatedId,
		listId,
		labelId,
		multiple,
		disabled,
		readOnly,
		required,
		modal,
		value,
		selectedAny,
		selectedItem,
		items,
		itemToLabel,
		itemToValue,
		equal,
		highlightItemOnHover,
		registry,
		highlighted,
		highlightedRef,
		typeahead,
		virtualized,
		flatItems,
		list.highlightIndex,
		list.activeIndexRef,
		keyboardActive,
		highlight,
		list.move,
		setValue,
		openWith,
		close,
		layer,
		escapeFromReact,
		markFocus,
		valueElement,
		listElement,
		setListElementLive,
		scrollUpVisible,
		scrollDownVisible,
		arrowCount,
		registerScrollArrow,
		updateScrollArrows,
		onScroll,
		scrollerOf,
		onOpenChangeComplete
	]);
	useIsoLayoutEffect(() => {
		const popup = root.popupElement;
		const up = popup?.querySelector("[data-direction=up]");
		const down = popup?.querySelector("[data-direction=down]");
		scrollUpRef.current = up && scrollUpVisible ? up.offsetHeight : 0;
		scrollDownRef.current = down && scrollDownVisible ? down.offsetHeight : 0;
	}, [
		root.popupElement,
		scrollUpVisible,
		scrollDownVisible
	]);
	const hasMultipleSelection = multiple && Array.isArray(value) && value.length > 0;
	const hiddenInputName = multiple ? void 0 : name;
	const hiddenInputs = React.useMemo(() => {
		if (!multiple || !Array.isArray(value) || !name) return null;
		return value.map((v) => {
			const serialized = stringifyAsValue(v, itemToValue);
			return /* @__PURE__ */ jsx("input", {
				type: "hidden",
				form,
				name,
				value: serialized
			}, serialized);
		});
	}, [
		multiple,
		value,
		form,
		name,
		itemToValue
	]);
	const mergedInputRef = useMergedRefs(inputRef, validation.inputRef);
	const serializedValue = multiple && Array.isArray(value) && value.length === 0 ? "" : stringifyAsValue(value, itemToValue);
	return /* @__PURE__ */ jsx(PopupRootProvider, {
		value: root,
		children: /* @__PURE__ */ jsxs(SelectContext.Provider, {
			value: context,
			children: [
				children,
				/* @__PURE__ */ jsx("input", {
					...validation.getInputValidationProps({
						onFocus() {
							triggerRef.current?.focus({ focusVisible: true });
						},
						onChange(event) {
							if (event.nativeEvent.defaultPrevented) return;
							if (multiple) return;
							const next = event.currentTarget.value;
							const details = createChangeEventDetails("none", event.nativeEvent);
							const match = (latest.current.mounted && !virtualized ? registry.getEntries().map((entry) => entry.meta.value) : itemsAsEntries(context.items).map((entry) => entry.value)).find((candidate) => stringifyAsValue(candidate, itemToValue).toLowerCase() === next.toLowerCase() || stringifyAsLabel(candidate, itemToLabel).toLowerCase() === next.toLowerCase());
							if (match !== void 0 && match !== null) {
								setDirty(match !== validityData.initialValue);
								setValue(match, details);
								if (shouldValidateOnChange()) validation.commit(match);
							}
						}
					}),
					form,
					name: hiddenInputName,
					autoComplete,
					value: serializedValue,
					disabled,
					required: required && !hasMultipleSelection,
					readOnly,
					ref: mergedInputRef,
					style: name ? visuallyHiddenInput : visuallyHidden,
					tabIndex: -1,
					"aria-hidden": true,
					suppressHydrationWarning: true
				}),
				hiddenInputs
			]
		})
	});
}
if (process.env.NODE_ENV !== "production") SelectRoot.displayName = "SelectRoot";
/** An accessible label that is automatically associated with the select trigger. Renders a `<div>`. */
function SelectLabel(props) {
	const { ref, id: _ignored, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const select = useSelectContext("Select.Label");
	const field = useFieldRootContext();
	const labelProps = useLabel({
		id: select.id ? `${select.id}-label` : void 0,
		fallbackControlId: select.root.triggerElement?.id ?? select.id,
		setLabelId: select.setLabelId
	});
	return useRenderElement("div", props, {
		ref,
		state: field.state,
		props: [labelProps, elementProps],
		stateAttributesMapping: fieldValidityMapping
	});
}
if (process.env.NODE_ENV !== "production") SelectLabel.displayName = "SelectLabel";
const TRIGGER_MAPPING = {
	...pressableTriggerOpenStateMapping,
	...fieldValidityMapping,
	value: () => null
};
/** A release this close to the trigger's box (px) is still on the trigger. */
const TRIGGER_RELEASE_SLOP = 2;
/** A button that opens the select popup. Renders a `<button role="combobox">`. */
function SelectTrigger(componentProps) {
	const { disabled: disabledProp = false, nativeButton = true, id: idProp, ref, ...rest } = componentProps;
	const select = useSelectContext("Select.Trigger");
	const { root } = select;
	const { setTouched, setFocused, validationMode, state: fieldState, disabled: fieldDisabled, validation } = useFieldRootContext();
	const { labelId: fieldLabelId } = useLabelableContext();
	const disabled = fieldDisabled || select.disabled || disabledProp;
	const readOnly = select.readOnly;
	const id = idProp ?? select.id;
	useLabelableId({ id });
	const [element, setElement] = React.useState(null);
	const latest = React.useRef({
		select,
		disabled,
		readOnly
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			select,
			disabled,
			readOnly
		};
	});
	useIsoLayoutEffect(() => {
		select.triggerRef.current = element;
		return element ? root.registerTrigger(element, { id }) : void 0;
	}, [
		element,
		root.registerTrigger,
		select.triggerRef,
		id
	]);
	/** The mouse press already toggled the popup: the click that follows it does nothing. */
	const pressed = React.useRef(false);
	/** The press that opened the popup is still being handled: the browser focuses the trigger after the mouse button goes down, which is not a reason to close an aligned popup. */
	const justPressed = React.useRef(false);
	const release = React.useRef(null);
	React.useEffect(() => () => release.current?.(), []);
	const open = root.open;
	const hasSelected = select.hasSelectedValue;
	const watchRelease = (trigger) => {
		release.current?.();
		const doc = trigger.ownerDocument;
		const onMouseUp = (event) => {
			stop();
			const target = event.target;
			if (!isElementNode(target)) return;
			if (!trigger.contains(target)) pressed.current = false;
			if (trigger.contains(target) || latest.current.select.root.positionerElement?.contains(target)) return;
			const box = trigger.getBoundingClientRect();
			if (event.clientX >= box.left - TRIGGER_RELEASE_SLOP && event.clientX <= box.right + TRIGGER_RELEASE_SLOP && event.clientY >= box.top - TRIGGER_RELEASE_SLOP && event.clientY <= box.bottom + TRIGGER_RELEASE_SLOP) return;
			latest.current.select.close(createChangeEventDetails("cancel-open", event));
		};
		const stop = () => {
			doc.removeEventListener("mouseup", onMouseUp);
			release.current = null;
		};
		const timer = setTimeout(() => doc.addEventListener("mouseup", onMouseUp, { once: true }), 0);
		release.current = () => {
			clearTimeout(timer);
			stop();
		};
	};
	const toggle = (event, key) => {
		const details = createChangeEventDetails(key ? "list-navigation" : "trigger-press", event.nativeEvent, event.currentTarget);
		if (root.open && !key) {
			select.close(details);
			return;
		}
		select.openWith(details, key);
	};
	const state = {
		...fieldState,
		open,
		disabled,
		readOnly,
		required: select.required,
		value: select.value,
		placeholder: !hasSelected
	};
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	const ariaLabelledBy = fieldLabelId ?? select.labelId;
	return useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			setElement,
			buttonRef
		],
		props: [
			{
				id,
				role: "combobox",
				"aria-expanded": open ? "true" : "false",
				"aria-haspopup": "listbox",
				"aria-controls": open ? select.listId : void 0,
				"aria-labelledby": ariaLabelledBy,
				"aria-readonly": readOnly || void 0,
				"aria-required": select.required || void 0,
				tabIndex: disabled ? -1 : 0,
				onPointerDown(event) {
					root.pointerTypeRef.current = event.pointerType;
					pressed.current = false;
				},
				onPointerMove() {
					select.keyboardActive.current = false;
				},
				onFocus(event) {
					setFocused(true);
					select.markFocus();
					if (root.open && select.layout.current.alignActive && !justPressed.current) select.close(createChangeEventDetails("none", event.nativeEvent));
				},
				onBlur(event) {
					const next = event.relatedTarget;
					if (isElementNode(next) && root.positionerElement?.contains(next)) return;
					setTouched(true);
					setFocused(false);
					if (validationMode === "onBlur") validation.commit(select.value);
				},
				onMouseDown(event) {
					if (disabled || readOnly || event.button !== 0) return;
					if (root.pointerTypeRef.current === "touch" || root.pointerTypeRef.current === "pen") return;
					pressed.current = true;
					justPressed.current = true;
					setTimeout(() => {
						justPressed.current = false;
					}, 0);
					if (!root.open) watchRelease(event.currentTarget);
					toggle(event);
				},
				onClick(event) {
					if (pressed.current) {
						pressed.current = false;
						return;
					}
					if (disabled || readOnly) return;
					toggle(event);
				},
				onKeyDown(event) {
					pressed.current = false;
					select.keyboardActive.current = true;
					select.escapeFromReact(event);
					if (disabled || readOnly || event.defaultPrevented) return;
					if (!root.open) {
						const key = listboxTriggerKey(event);
						if (key) {
							event.preventDefault();
							toggle(event, key);
							return;
						}
						if (!select.multiple && isTypeaheadKey(event, select.typeahead.current.buffer())) {
							const choice = closedChoice(select, event.key);
							if (event.key === " ") event.preventDefault();
							if (choice) select.setValue(choice.value, createChangeEventDetails("none", event.nativeEvent, event.currentTarget));
						}
					}
				}
			},
			omitRenderProps(rest),
			validation.getValidationProps,
			((external) => getButtonProps(external)),
			((merged) => ({
				...merged,
				role: "combobox"
			}))
		],
		stateAttributesMapping: TRIGGER_MAPPING
	});
}
if (process.env.NODE_ENV !== "production") SelectTrigger.displayName = "SelectTrigger";
/** The item a typed character chooses on a closed select: the registered items when the popup was ever mounted, else what `items` says. */
function closedChoice(select, key) {
	const registered = select.registry.getEntries();
	const source = registered.length > 0 && !select.virtualized ? registered.map((entry) => ({
		value: entry.meta.value,
		label: entry.meta.label ?? entry.element.textContent ?? "",
		disabled: entry.meta.disabled
	})) : itemsAsEntries(select.items).map((entry) => ({
		value: entry.value,
		label: typeof entry.label === "string" || typeof entry.label === "number" ? String(entry.label) : stringifyAsLabel(entry.value, select.itemToStringLabel),
		disabled: entry.disabled === true
	}));
	if (source.length === 0) return null;
	const current = source.findIndex((entry) => select.hasSelectedItem && isValueSelected(select.value, entry.value, {
		multiple: false,
		equal: select.equal
	}));
	const next = select.typeahead.current.next(key, current, {
		count: source.length,
		isDisabled: (index) => source[index]?.disabled === true,
		disabled: "skip",
		labelAt: (index) => source[index]?.label ?? ""
	});
	const hit = next === null ? void 0 : source[next];
	return hit ? { value: hit.value } : null;
}
const VALUE_MAPPING = { value: () => null };
/** A text label of the currently selected item. Renders a `<span>`. */
function SelectValue(componentProps) {
	const { children: childrenProp, placeholder, ref, ...rest } = componentProps;
	const select = useSelectContext("Select.Value");
	const { value, items, itemToStringLabel, hasSelectedValue: hasSelected } = select;
	const nullLabel = !hasSelected && placeholder != null && childrenProp == null && hasNullItemLabel(items);
	const state = {
		value,
		placeholder: !hasSelected
	};
	let children = null;
	if (typeof childrenProp === "function") children = childrenProp(value);
	else if (childrenProp != null) children = childrenProp;
	else if (!hasSelected && placeholder != null && !nullLabel) children = placeholder;
	else if (Array.isArray(value)) children = joinLabels(resolveMultipleLabels(value, items, itemToStringLabel));
	else children = resolveSelectedLabel(value, items, itemToStringLabel);
	return useRenderElement("span", componentProps, {
		state,
		ref: [ref, select.setValueElement],
		props: [{ children }, omitRenderProps(rest)],
		stateAttributesMapping: VALUE_MAPPING
	});
}
if (process.env.NODE_ENV !== "production") SelectValue.displayName = "SelectValue";
function joinLabels(labels) {
	return labels.flatMap((label, index) => index === 0 ? [/* @__PURE__ */ jsx(React.Fragment, { children: label }, index)] : [", ", /* @__PURE__ */ jsx(React.Fragment, { children: label }, index)]);
}
/** An icon that indicates that the trigger button opens a select popup. Renders a `<span>`. */
function SelectIcon(componentProps) {
	const { ref, ...rest } = componentProps;
	const select = useSelectContext("Select.Icon");
	return useRenderElement("span", componentProps, {
		state: { open: select.root.open },
		ref,
		props: [{
			"aria-hidden": true,
			children: "▼"
		}, omitRenderProps(rest)],
		stateAttributesMapping: triggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") SelectIcon.displayName = "SelectIcon";
/** Moves the select popup into the page's body (or `container`) while it is open. */
function SelectPortal(props) {
	const select = useSelectContext("Select.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root: select.root,
		props,
		preserveTabOrder: props.preserveTabOrder ?? true
	});
}
if (process.env.NODE_ENV !== "production") SelectPortal.displayName = "SelectPortal";
/** An overlay displayed beneath the select popup. Renders a `<div>`. */
function SelectBackdrop(props) {
	return usePopupBackdrop(useSelectContext("Select.Backdrop").root, props);
}
if (process.env.NODE_ENV !== "production") SelectBackdrop.displayName = "SelectBackdrop";
const ALIGNED_STYLE = { position: "fixed" };
/** A sheet: the bottom edge of the viewport, both sides (logical, so the same in RTL). */
const SHEET_STYLE = {
	position: "fixed",
	insetInline: 0,
	bottom: 0
};
/** The scroller of an aligned popup that has no `Select.List`. */
const LIST_FUNCTIONAL_STYLES = {
	position: "relative",
	maxHeight: "100%",
	overflowX: "hidden",
	overflowY: "auto"
};
/** Positions the select popup. Renders a `<div>`. */
function SelectPositioner(componentProps) {
	const { alignItemWithTrigger = true, sheet = false, side = "bottom", align = "center", collisionAvoidance, disableAnchorTracking, ...rest } = componentProps;
	const select = useSelectContext("Select.Positioner");
	const { root } = select;
	const rtl = useDirection() === "rtl";
	const [controlledAlign, setControlledAlign] = React.useState(alignItemWithTrigger);
	const touch = root.openMethod === "touch";
	const alignActive = root.mounted && controlledAlign && !touch && !sheet && !select.virtualized;
	if (!root.mounted && controlledAlign !== alignItemWithTrigger) setControlledAlign(alignItemWithTrigger);
	select.layout.current.alignActive = alignActive;
	const { element, context } = usePositioner({
		root,
		props: {
			...rest,
			side,
			align,
			collisionAvoidance: collisionAvoidance ?? { fallbackAxisSide: "none" },
			disableAnchorTracking: disableAnchorTracking ?? (alignActive || sheet)
		},
		defaultSide: "bottom",
		inert: !root.open,
		replaceStyle: alignActive ? ALIGNED_STYLE : sheet ? SHEET_STYLE : void 0,
		extraState: alignActive ? { side: "none" } : void 0
	});
	const { isPositioned } = context;
	const original = React.useRef(null);
	const placed = React.useRef(false);
	useIsoLayoutEffect(() => {
		if (root.open) return;
		placed.current = false;
		select.layout.current.placed = false;
		select.layout.current.reachedMax = false;
	}, [root.open, select.layout]);
	useIsoLayoutEffect(() => {
		if (root.open || alignActive) return;
		if (original.current) restoreSelectPositionerStyles(root.positionerElement, original.current);
		original.current = null;
	}, [
		root.open,
		alignActive,
		root.positionerElement
	]);
	const [relayout, setRelayout] = React.useState(0);
	const itemCount = select.registry.entries.length;
	const lastItemCount = React.useRef(itemCount);
	useIsoLayoutEffect(() => {
		const before = lastItemCount.current;
		lastItemCount.current = itemCount;
		if (before === 0 || before === itemCount || !root.open || !alignActive || !placed.current) return;
		placed.current = false;
		select.layout.current.placed = false;
		select.layout.current.reachedMax = false;
		setRelayout((n) => n + 1);
	}, [
		itemCount,
		root.open,
		alignActive,
		select.layout
	]);
	const latestSelect = React.useRef(select);
	useIsoLayoutEffect(() => {
		latestSelect.current = select;
	});
	const { listElement, valueElement } = select;
	const ending = root.transitionStatus === "ending";
	useIsoLayoutEffect(() => {
		const current = latestSelect.current;
		const positioner = root.positionerElement;
		const popup = root.popupElement;
		const trigger = root.triggerElement;
		if (!root.open || !positioner || !popup || !trigger || ending) return;
		if (alignActive && !isPositioned) return;
		if (!alignActive) {
			placed.current = true;
			current.layout.current.placed = true;
			popup.style.removeProperty("--transform-origin");
			current.updateScrollArrows();
			return;
		}
		if (placed.current) return;
		if (original.current === null) original.current = captureSelectPositionerStyles(positioner);
		else {
			restoreSelectPositionerStyles(positioner, original.current);
			popup.style.removeProperty("height");
		}
		const result = alignSelectPopup({
			trigger,
			positioner,
			popup,
			scroller: listElement ?? popup,
			value: valueElement,
			text: selectedTextOf(current)
		}, rtl);
		placed.current = true;
		current.layout.current.placed = true;
		if (result.kind === "fallback") {
			restoreSelectPositionerStyles(positioner, original.current);
			popup.style.removeProperty("height");
			setControlledAlign(false);
			return;
		}
		current.layout.current.reachedMax = result.reachedMax;
		current.updateScrollArrows();
		if (current.highlightItemOnHover && !current.hasSelectedItem && current.highlightedRef.current === null) {
			const first = current.registry.getEntries()[0];
			if (first) current.highlight(first.element, { focus: false });
		}
	}, [
		root.open,
		root.positionerElement,
		root.popupElement,
		root.triggerElement,
		ending,
		alignActive,
		isPositioned,
		listElement,
		valueElement,
		rtl,
		relayout
	]);
	const win = root.positionerElement?.ownerDocument.defaultView ?? null;
	const { close } = select;
	React.useEffect(() => {
		if (!alignActive || !root.open || !win) return void 0;
		const onResize = (event) => close(createChangeEventDetails("window-resize", event));
		win.addEventListener("resize", onResize);
		return () => win.removeEventListener("resize", onResize);
	}, [
		alignActive,
		root.open,
		win,
		close
	]);
	const blocking = select.modal || alignActive;
	const [touchFullWidth, setTouchFullWidth] = React.useState(false);
	useIsoLayoutEffect(() => {
		const positioner = root.positionerElement;
		if (!blocking || !root.open || !touch || !positioner) {
			setTouchFullWidth(false);
			return;
		}
		const viewport = positioner.ownerDocument.documentElement.clientWidth;
		setTouchFullWidth(viewport > 0 && positioner.offsetWidth > 0 && positioner.offsetWidth >= viewport - 20);
	}, [
		blocking,
		root.open,
		touch,
		root.positionerElement
	]);
	useScrollLock(blocking && root.open && (!touch || touchFullWidth), root.triggerElement);
	const aligned = React.useMemo(() => ({
		alignActive,
		renderedSide: alignActive ? "none" : context.side,
		align: context.align,
		setControlledAlign
	}), [
		alignActive,
		context.side,
		context.align
	]);
	return /* @__PURE__ */ jsx(PositionerContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsxs(SelectPositionerContext.Provider, {
			value: aligned,
			children: [root.mounted && select.modal ? /* @__PURE__ */ jsx(Shield, {
				inert: !root.open,
				cutout: root.triggerElement
			}) : null, element]
		})
	});
}
if (process.env.NODE_ENV !== "production") SelectPositioner.displayName = "SelectPositioner";
/** A container for the select list. Renders a `<div>`. */
function SelectPopup(componentProps) {
	const { finalFocus, ref, ...rest } = componentProps;
	const select = useSelectContext("Select.Popup");
	const { root, registry } = select;
	const positioner = useSelectPositionerContext("Select.Popup");
	const rtl = useDirection() === "rtl";
	const latest = React.useRef({
		finalFocus,
		root,
		select
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			finalFocus,
			root,
			select
		};
	});
	const initialFocus = useStableCallback(() => {
		const { root: current, select: currentSelect } = latest.current;
		if (currentSelect.virtualized) return initialVirtualFocus(currentSelect, current.openMethod, current.popupElement);
		const entries = registry.getEntries();
		const selectedIndex = entries.findIndex((entry) => currentSelect.hasSelectedItem && isValueSelected(currentSelect.multiple && Array.isArray(currentSelect.value) ? currentSelect.value.slice(-1) : currentSelect.value, entry.meta.value, {
			multiple: currentSelect.multiple,
			equal: currentSelect.equal
		}));
		const key = currentSelect.pendingKey.current;
		currentSelect.pendingKey.current = null;
		const wanted = listboxFocusOnOpen({
			hasSelected: selectedIndex >= 0,
			key,
			method: current.openMethod
		});
		const target = wanted === "selected" ? entries[selectedIndex] : wanted === "first" ? entries[0] : wanted === "last" ? entries[entries.length - 1] : void 0;
		if (!target) return current.popupElement ?? true;
		currentSelect.highlight(target.element, {
			focus: false,
			scroll: true
		});
		return target.element;
	});
	const returnFocus = () => {
		const { finalFocus: wanted, root: current } = latest.current;
		const reason = current.openReason;
		if (reason === "outside-press" || reason === "focus-out" || reason === "window-resize") return wanted === void 0 ? false : resolveFinalFocus(wanted, current.openMethod ?? "", null) ?? false;
		return resolveFinalFocus(wanted, current.openMethod ?? "", current.triggerElement) ?? false;
	};
	useFocusTrap({
		enabled: root.open,
		container: root.popupElement,
		trap: false,
		layer: select.layer,
		initialFocus: false,
		returnFocus
	});
	const popupElement = root.popupElement;
	const { updateScrollArrows } = select;
	useIsoLayoutEffect(() => {
		if (!root.open || !popupElement) return void 0;
		const view = popupElement.ownerDocument.defaultView ?? window;
		const frame = view.requestAnimationFrame(() => {
			const target = initialFocus();
			const element = target === true ? popupElement : target;
			if (element && element.ownerDocument.activeElement !== element) element.focus({ preventScroll: true });
			updateScrollArrows();
		});
		return () => view.cancelAnimationFrame(frame);
	}, [
		root.open,
		popupElement,
		initialFocus,
		updateScrollArrows
	]);
	const spacePending = React.useRef(null);
	const onKeyUp = (event) => {
		if (event.key !== " ") return;
		const item = spacePending.current;
		spacePending.current = null;
		if (item && event.target === item && !select.typing()) item.click();
	};
	const onKeyDown = (event) => {
		select.keyboardActive.current = true;
		select.escapeFromReact(event);
		if (event.defaultPrevented || event.isPropagationStopped()) return;
		const target = event.target;
		if (!isElementNode(target) || !event.currentTarget.contains(target)) return;
		const entries = registry.getEntries();
		const virtual = select.virtualized;
		const current = virtual ? select.activeIndexRef.current ?? -1 : entries.findIndex((entry) => entry.element === select.highlightedRef.current);
		const highlightedItem = virtual ? select.highlightedRef.current : entries[current]?.element;
		if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && (event.key !== " " || select.typing())) {
			const labelAt = virtual ? (index) => itemLabelText(select.flatItems[index], select.itemToStringLabel) : (index) => entries[index]?.meta.label ?? entries[index]?.element.textContent ?? "";
			const next = select.typeahead.current.next(event.key, current, {
				count: virtual ? select.flatItems.length : entries.length,
				labelAt,
				disabled: "focusable"
			});
			if (event.key === " ") event.preventDefault();
			if (next !== null && virtual) select.highlightIndex(next, {
				scroll: true,
				reason: "keyboard"
			});
			else if (next !== null && entries[next]) select.highlight(entries[next].element, { scroll: true });
			return;
		}
		const command = listboxKeyCommand(event, {
			dir: rtl ? "rtl" : "ltr",
			spaceActivates: !select.typing()
		});
		if (!command) return;
		switch (command.kind) {
			case "move":
				event.preventDefault();
				select.moveHighlight(command.move);
				return;
			case "activate": {
				const item = highlightedItem ?? (isElementNode(target) && target.matches("[role=option]") ? target : void 0);
				if (!item) return;
				event.preventDefault();
				if (event.repeat) return;
				if (command.key === "Enter") item.click();
				else spacePending.current = item;
				return;
			}
			case "commit": {
				const item = highlightedItem;
				event.preventDefault();
				if (!item) {
					select.close(createChangeEventDetails("list-navigation", event.nativeEvent));
					return;
				}
				item.click();
				if (select.multiple) select.close(createChangeEventDetails("list-navigation", event.nativeEvent));
				return;
			}
			default: return;
		}
	};
	const aligned = positioner.alignActive;
	const state = {
		open: root.open,
		side: positioner.renderedSide,
		align: positioner.align,
		transitionStatus: root.transitionStatus
	};
	const elementProps = omitRenderProps(rest);
	const hasList = select.listElement !== null;
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			root.presence.ref,
			root.setPopupElement
		],
		props: [
			{
				...hasList ? { role: "presentation" } : {
					role: "listbox",
					"aria-multiselectable": select.multiple || void 0,
					id: select.listId,
					...listboxName(select)
				},
				tabIndex: -1,
				onKeyDown,
				onKeyUp,
				onFocus: select.markFocus,
				onMouseMove() {
					select.keyboardActive.current = false;
				},
				onScroll(event) {
					if (!hasList) select.onScroll(event.currentTarget);
				},
				...select.layer.reactTreeProps,
				...aligned ? { style: hasList ? { height: "100%" } : LIST_FUNCTIONAL_STYLES } : null,
				...!hasList && select.hasScrollArrows && root.openMethod !== "touch" ? { style: {
					...aligned ? LIST_FUNCTIONAL_STYLES : null,
					scrollbarWidth: "none"
				} } : null
			},
			startingStyle(root.transitionStatus),
			elementProps
		],
		stateAttributesMapping: popupMapping
	});
	return /* @__PURE__ */ jsx(LayerParentProvider, {
		layer: select.layer,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") SelectPopup.displayName = "SelectPopup";
/** The listbox is named like the trigger: the Field's or the Select's label, else the trigger's own `aria-label`, else the trigger itself. */
function listboxName(select) {
	const trigger = select.root.triggerElement;
	const labelledBy = select.labelId ?? trigger?.getAttribute("aria-labelledby") ?? void 0;
	if (labelledBy) return { "aria-labelledby": labelledBy };
	const label = trigger?.getAttribute("aria-label");
	if (label) return { "aria-label": label };
	return trigger?.id ? { "aria-labelledby": trigger.id } : {};
}
/** A container for the select options. Renders a `<div role="listbox">` and is what scrolls. */
function SelectList(componentProps) {
	const { ref, ...rest } = componentProps;
	const select = useSelectContext("Select.List");
	const positioner = useSelectPositionerContext("Select.List");
	const hasArrows = select.hasScrollArrows && select.root.openMethod !== "touch";
	return useRenderElement("div", componentProps, {
		ref: [ref, select.setListElement],
		props: [{
			id: select.listId,
			role: "listbox",
			"aria-multiselectable": select.multiple || void 0,
			...listboxName(select),
			onScroll(event) {
				select.onScroll(event.currentTarget);
			},
			style: {
				...positioner.alignActive ? LIST_FUNCTIONAL_STYLES : null,
				...hasArrows ? { scrollbarWidth: "none" } : null
			}
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") SelectList.displayName = "SelectList";
/** Displays an element positioned against the select popup anchor. Not drawn while the popup is laid over the trigger. Renders a `<div>`. */
function SelectArrow(props) {
	const select = useSelectContext("Select.Arrow");
	const positioner = useSelectPositionerContext("Select.Arrow");
	const element = useArrow("Select.Arrow", select.root, props);
	return positioner.alignActive ? null : element;
}
if (process.env.NODE_ENV !== "production") SelectArrow.displayName = "SelectArrow";
const GroupContext = /* @__PURE__ */ React.createContext(null);
/** Groups related options with a label. Renders a `<div role="group">`. */
function SelectGroup(componentProps) {
	const { ref, ...rest } = componentProps;
	const [labelId, setLabelId] = React.useState(void 0);
	const value = React.useMemo(() => ({ setLabelId }), []);
	const element = useRenderElement("div", componentProps, {
		ref,
		props: [{
			role: "group",
			"aria-labelledby": labelId
		}, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(GroupContext.Provider, {
		value,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") SelectGroup.displayName = "SelectGroup";
/** An accessible label that is automatically associated with its parent group. Renders a `<div>`. */
function SelectGroupLabel(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const group = React.useContext(GroupContext);
	if (!group) throw new Error("kitora: <Select.GroupLabel> must be used within <Select.Group>.");
	const id = useId$1(idProp);
	const { setLabelId } = group;
	useIsoLayoutEffect(() => {
		setLabelId(id);
		return () => setLabelId(void 0);
	}, [id, setLabelId]);
	return useRenderElement("div", componentProps, {
		ref,
		props: [{ id }, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") SelectGroupLabel.displayName = "SelectGroupLabel";
/**
* A line between groups of options. Renders a `<div>`. Base UI's is the plain `Separator` (`role="separator"`), which ARIA does not allow inside a
* listbox (its children are options and groups: axe reports `aria-required-children`), so this one is presentational: the line is drawn, the
* accessibility tree does not see it.
*/
function SelectSeparator(componentProps) {
	const { orientation = "horizontal", ref, ...rest } = componentProps;
	return useRenderElement("div", componentProps, {
		state: { orientation },
		ref,
		props: [{ role: "presentation" }, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") SelectSeparator.displayName = "SelectSeparator";
const ItemContext = /* @__PURE__ */ React.createContext(null);
/** An individual option in the select popup. Renders a `<div role="option">`. */
const SelectItem = /* @__PURE__ */ React.memo(function SelectItem(componentProps) {
	const { value: itemValue = null, label, index, disabled = false, focusableWhenDisabled = true, nativeButton = false, id: idProp, ref, ...rest } = componentProps;
	const select = useSelectContext("Select.Item");
	const { registry } = select;
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const textRef = React.useRef(null);
	const meta = React.useMemo(() => ({
		index,
		value: itemValue,
		label,
		disabled,
		text: textRef
	}), [
		index,
		itemValue,
		label,
		disabled
	]);
	const skipped = disabled && !focusableWhenDisabled;
	const { register } = registry;
	useIsoLayoutEffect(() => element && !skipped ? register(element, meta) : void 0, [
		element,
		register,
		meta,
		skipped
	]);
	const selected = isValueSelected(select.value, itemValue, {
		multiple: select.multiple,
		equal: select.equal
	});
	const highlighted = element !== null && select.highlighted === element;
	const pointerType = React.useRef("mouse");
	const didPointerDown = React.useRef(false);
	const latest = React.useRef({
		disabled,
		selected,
		itemValue,
		select
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			disabled,
			selected,
			itemValue,
			select
		};
	});
	const commit = (event) => {
		const { selected: isSelected, itemValue: value, select: current } = latest.current;
		const next = pickValue(current.value, value, {
			multiple: current.multiple,
			isSelected,
			equal: current.equal
		});
		current.setValue(next, createChangeEventDetails("item-press", event));
		if (!current.multiple) current.close(createChangeEventDetails("item-press", event));
	};
	const state = {
		disabled,
		selected,
		highlighted
	};
	const contextValue = React.useMemo(() => ({
		selected,
		textRef
	}), [selected]);
	const rendered = useRenderElement("div", componentProps, {
		state,
		ref: [ref, setElement],
		props: [{
			id,
			role: "option",
			"aria-selected": selected,
			"aria-disabled": disabled || void 0,
			tabIndex: highlighted ? 0 : -1,
			...nativeButton ? { type: "button" } : null,
			onFocus(event) {
				if (!skipped && select.highlighted !== event.currentTarget) select.highlight(event.currentTarget, { focus: false });
				select.markFocus();
			},
			onMouseMove(event) {
				select.keyboardActive.current = false;
				if (!skipped && select.highlightItemOnHover && select.highlighted !== event.currentTarget) select.highlight(event.currentTarget);
			},
			onPointerLeave(event) {
				if (event.pointerType !== "mouse" || !select.highlightItemOnHover || select.highlighted !== event.currentTarget) return;
				select.highlight(null);
			},
			onPointerEnter(event) {
				pointerType.current = event.pointerType;
			},
			onPointerDown(event) {
				pointerType.current = event.pointerType;
				didPointerDown.current = true;
			},
			onClick(event) {
				didPointerDown.current = false;
				if (latest.current.disabled) {
					event.preventDefault();
					return;
				}
				if (select.readOnly) return;
				commit(event.nativeEvent);
			},
			onMouseUp(event) {
				if (latest.current.disabled || select.readOnly) return;
				if (didPointerDown.current) {
					didPointerDown.current = false;
					return;
				}
				const now = typeof performance === "undefined" ? Date.now() : performance.now();
				if (!releaseChooses({
					elapsed: now - select.openedAt.current,
					itemSelected: latest.current.selected,
					hasSelectedItem: select.hasSelectedItem
				})) return;
				if (pointerType.current !== "touch" && select.highlighted !== event.currentTarget) return;
				event.currentTarget.click();
			}
		}, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(ItemContext.Provider, {
		value: contextValue,
		children: rendered
	});
});
if (process.env.NODE_ENV !== "production") SelectItem.displayName = "SelectItem";
/** A text label of the select item. Renders a `<div>`; the popup lines it up with the value when it is laid over the trigger. */
function SelectItemText(componentProps) {
	const { ref, ...rest } = componentProps;
	const item = React.useContext(ItemContext);
	if (!item) throw new Error("kitora: <Select.ItemText> must be used within <Select.Item>.");
	const { textRef } = item;
	const setText = React.useCallback((node) => {
		textRef.current = node;
	}, [textRef]);
	return useRenderElement("div", componentProps, {
		ref: [setText, ref],
		props: omitRenderProps(rest)
	});
}
if (process.env.NODE_ENV !== "production") SelectItemText.displayName = "SelectItemText";
const INDICATOR_MAPPING = transitionStatusMapping;
/** Indicates whether the select item is selected. Renders a `<span>`. */
function SelectItemIndicator(props) {
	const { keepMounted = false, ...rest } = props;
	const item = React.useContext(ItemContext);
	if (!item) throw new Error("kitora: <Select.ItemIndicator> must be used within <Select.Item>.");
	const presence = usePresence(item.selected);
	const mounted = item.selected || keepMounted || presence.mounted;
	const state = {
		selected: item.selected,
		transitionStatus: transitionStatusOfPresence(presence.state)
	};
	const { ref, children, ...elementRest } = rest;
	return useRenderElement("span", props, {
		state,
		ref: [ref, presence.ref],
		props: [{
			"aria-hidden": true,
			children: children ?? "✔️"
		}, omitRenderProps(elementRest)],
		stateAttributesMapping: INDICATOR_MAPPING,
		enabled: mounted
	});
}
if (process.env.NODE_ENV !== "production") SelectItemIndicator.displayName = "SelectItemIndicator";
const ARROW_MAPPING = { ...transitionStatusMapping };
function ScrollArrow(props) {
	const { direction, keepMounted = false, children, ref, ...rest } = props;
	const up = direction === "up";
	const select = useSelectContext(up ? "Select.ScrollUpArrow" : "Select.ScrollDownArrow");
	const positioner = useSelectPositionerContext(up ? "Select.ScrollUpArrow" : "Select.ScrollDownArrow");
	const visible = (up ? select.scrollUpVisible : select.scrollDownVisible) && select.root.openMethod !== "touch";
	const presence = usePresence(visible);
	const arrowRef = React.useRef(null);
	const timer = React.useRef(void 0);
	const { registerScrollArrow } = select;
	useIsoLayoutEffect(() => registerScrollArrow(), [registerScrollArrow]);
	React.useEffect(() => () => clearTimeout(timer.current), []);
	const stop = () => {
		clearTimeout(timer.current);
		timer.current = void 0;
	};
	const step = () => {
		const scroller = select.scrollerOf();
		if (!scroller) return;
		select.highlight(null, { focus: false });
		select.updateScrollArrows();
		const max = maxScrollOffset(scroller.scrollHeight, scroller.clientHeight);
		const scrollTop = normalizeScrollOffset(scroller.scrollTop, max);
		if (scrollTop === (up ? 0 : max)) {
			stop();
			return;
		}
		if (scrollTop !== scroller.scrollTop) scroller.scrollTop = scrollTop;
		const box = scroller.getBoundingClientRect();
		const items = select.registry.getEntries().map((entry) => {
			const rect = entry.element.getBoundingClientRect();
			return {
				offsetTop: rect.top - box.top - scroller.clientTop + scroller.scrollTop,
				offsetHeight: rect.height
			};
		});
		if (items.length > 0) scroller.scrollTop = scrollArrowTarget(items, up, scrollTop, scroller.clientHeight, arrowRef.current?.offsetHeight ?? 0, max);
		select.updateScrollArrows();
		timer.current = setTimeout(step, 40);
	};
	const state = {
		direction,
		visible,
		side: positioner.renderedSide,
		transitionStatus: transitionStatusOfPresence(presence.state)
	};
	return useRenderElement("div", props, {
		state,
		ref: [
			ref,
			arrowRef,
			presence.ref
		],
		props: [{
			"aria-hidden": true,
			children: children ?? (up ? "▲" : "▼"),
			style: { position: "absolute" },
			onMouseMove(event) {
				if (event.movementX === 0 && event.movementY === 0 || timer.current !== void 0) return;
				select.highlight(null, { focus: false });
				timer.current = setTimeout(step, 40);
			},
			onMouseLeave: stop
		}, omitRenderProps(rest)],
		stateAttributesMapping: ARROW_MAPPING,
		enabled: visible || keepMounted || presence.mounted
	});
}
/** An element that scrolls the list up while the pointer rests on it. Renders a `<div>`; shown only while there is something above. */
function SelectScrollUpArrow(props) {
	return /* @__PURE__ */ jsx(ScrollArrow, {
		...props,
		direction: "up"
	});
}
if (process.env.NODE_ENV !== "production") SelectScrollUpArrow.displayName = "SelectScrollUpArrow";
/** An element that scrolls the list down while the pointer rests on it. Renders a `<div>`; shown only while there is more below. */
function SelectScrollDownArrow(props) {
	return /* @__PURE__ */ jsx(ScrollArrow, {
		...props,
		direction: "down"
	});
}
if (process.env.NODE_ENV !== "production") SelectScrollDownArrow.displayName = "SelectScrollDownArrow";
//#endregion
export { SelectArrow, SelectBackdrop, SelectGroup, SelectGroupLabel, SelectIcon, SelectItem, SelectItemIndicator, SelectItemText, SelectLabel, SelectList, SelectPopup, SelectPortal, SelectPositioner, SelectRoot, SelectScrollDownArrow, SelectScrollUpArrow, SelectSeparator, SelectTrigger, SelectValue };
