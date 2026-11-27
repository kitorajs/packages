"use client";
import { createCollatorItemFilter, createListboxFilter, createSingleSelectionFilter, defaultItemEquality, filterListboxItems, flattenListboxItems, isGroupedItems, removeItem, selectedIndexOf, selectedValueIncludes, shouldBypassFiltering, stringifyAsLabel, stringifyAsValue } from "../../core/listbox.js";
import { dismissNewestTransientPopup, hasTransientPopup } from "../../dom/transient-popups.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useDismissLayer } from "../dismiss-layer.js";
import { useMergedRefs } from "../useMergedRefs.js";
import { useStableCallback } from "../useStableCallback.js";
import { useFieldRootContext, useFormContext } from "../field/context.js";
import { useLabelableId } from "../field/labelable.js";
import { useRegisterFieldControl } from "../field/register-control.js";
import { createChangeEventDetails, createGenericEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import { visuallyHidden, visuallyHiddenInput } from "../visuallyHidden.js";
import { useValueChanged } from "../useValueChanged.js";
import { PopupRootProvider, usePopupRoot } from "../popup/root.js";
import { useListboxHighlight } from "../useListboxHighlight.js";
import { ComboboxContext } from "./context.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/combobox/aria-combobox.tsx
const EMPTY = [];
const NO_ACTIVE_VALUE = /* @__PURE__ */ Symbol("none");
const INITIAL_LAST_HIGHLIGHT = {
	value: NO_ACTIVE_VALUE,
	index: -1
};
/** The label an item shows in the input. */
function labelOf(value, toLabel) {
	return stringifyAsLabel(value, toLabel);
}
/** The root of the combobox family: no element of its own (a hidden input beside its children submits the value). */
function AriaCombobox(props) {
	const { id: idProp, onOpenChangeComplete, defaultSelectedValue = null, selectedValue: selectedValueProp, onSelectedValueChange, defaultInputValue: defaultInputValueProp, inputValue: inputValueProp, open: openProp, defaultOpen = false, selectionMode = "none", onItemHighlighted, name: nameProp, form, disabled: disabledProp = false, readOnly = false, required = false, inputRef: inputRefProp, grid = false, items, filteredItems: filteredItemsProp, filter: filterProp, openOnInputClick = true, autoHighlight = false, keepHighlight = false, highlightItemOnHover = true, loopFocus = true, homeEndKeys = false, highlightedValue, itemToStringLabel, itemToStringValue, isItemEqualToValue = defaultItemEquality, virtualized = false, inline = false, fillInputOnItemPress = true, modal = false, limit = -1, autoComplete = "list", formAutoComplete, locale, submitOnItemClick = false, actionsRef, onInputValueChange, onOpenChange, children } = props;
	const { clearErrors } = useFormContext();
	const { setDirty, validityData, shouldValidateOnChange, setFilled, name: fieldName, disabled: fieldDisabled, setTouched, setFocused, validationMode, validation } = useFieldRootContext();
	const id = useLabelableId({ id: idProp }) ?? void 0;
	const generatedListId = React.useId();
	const listId = id ? `${id}-list` : generatedListId;
	const collator = React.useMemo(() => createListboxFilter({ locale }), [locale]);
	const [queryChangedAfterOpen, setQueryChangedAfterOpen] = React.useState(false);
	const [closeQuery, setCloseQuery] = React.useState(null);
	const inputRef = React.useRef(null);
	const [inputElement, setInputElementState] = React.useState(null);
	const [inputInsidePopup, setInputInsidePopupState] = React.useState(true);
	const [inputGroupElement, setInputGroupElement] = React.useState(null);
	const [triggerElement, setTriggerElement] = React.useState(null);
	const [popupSide, setPopupSide] = React.useState(null);
	const [listElement, setListElementState] = React.useState(null);
	const listElementRef = React.useRef(null);
	const [labelId, setLabelId] = React.useState(void 0);
	const chipsContainerRef = React.useRef(null);
	const clearRef = React.useRef(null);
	const emptyRef = React.useRef(null);
	const selectionEvent = React.useRef(null);
	const hadInputClearRef = React.useRef(false);
	const pendingQueryHighlight = React.useRef(null);
	const awaitingItems = React.useRef(false);
	const pendingOpenFocus = React.useRef(null);
	const lastHighlight = React.useRef(INITIAL_LAST_HIGHLIGHT);
	const highlightReason = React.useRef("none");
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const multiple = selectionMode === "multiple";
	const single = selectionMode === "single";
	const hasInputValue = inputValueProp !== void 0 || defaultInputValueProp !== void 0;
	const hasItems = items !== void 0;
	const hasFilteredItemsProp = filteredItemsProp !== void 0;
	const autoHighlightMode = autoHighlight === "always" ? "always" : autoHighlight ? "input-change" : false;
	const equal = isItemEqualToValue;
	const toLabel = itemToStringLabel;
	const toValue = itemToStringValue;
	const [selectedValue, setSelectedValueUnwrapped] = useControlled({
		controlled: selectedValueProp,
		default: multiple ? defaultSelectedValue ?? EMPTY : defaultSelectedValue,
		name: "Combobox",
		state: "selectedValue"
	});
	const filter = React.useMemo(() => {
		if (filterProp === null) return null;
		if (filterProp !== void 0) return filterProp;
		if (single && !queryChangedAfterOpen) return createSingleSelectionFilter(collator, toLabel, selectedValue);
		return createCollatorItemFilter(collator, toLabel);
	}, [
		filterProp,
		single,
		selectedValue,
		queryChangedAfterOpen,
		collator,
		toLabel
	]);
	const initialInputValue = React.useRef(null);
	if (initialInputValue.current === null) initialInputValue.current = hasInputValue ? defaultInputValueProp ?? "" : single ? labelOf(selectedValue, toLabel) : "";
	const [inputValue, setInputValueUnwrapped] = useControlled({
		controlled: inputValueProp,
		default: initialInputValue.current,
		name: "Combobox",
		state: "inputValue"
	});
	const query = closeQuery ?? (inputValue === "" ? "" : String(inputValue).trim());
	const selectedLabel = single ? labelOf(selectedValue, toLabel) : "";
	const bypass = shouldBypassFiltering({
		single,
		queryChangedAfterOpen,
		query,
		selectedLabel,
		filter: collator
	});
	const filterQuery = bypass ? "" : query;
	const ignoreExternalFiltering = hasItems && hasFilteredItemsProp && bypass;
	const filteredItems = React.useMemo(() => {
		if (filteredItemsProp && !ignoreExternalFiltering) return filteredItemsProp;
		if (!items) return EMPTY;
		return filterListboxItems(items, filterQuery, {
			filter,
			itemToStringLabel: toLabel,
			limit
		});
	}, [
		filteredItemsProp,
		ignoreExternalFiltering,
		items,
		filterQuery,
		filter,
		toLabel,
		limit
	]);
	const flatFilteredItems = React.useMemo(() => isGroupedItems(filteredItems) ? flattenListboxItems(filteredItems) : filteredItems, [filteredItems]);
	const latestItems = React.useRef({
		flatFilteredItems,
		hasItems: hasItems || hasFilteredItemsProp
	});
	useIsoLayoutEffect(() => {
		latestItems.current = {
			flatFilteredItems,
			hasItems: hasItems || hasFilteredItemsProp
		};
	});
	const handleOpenChange = useStableCallback((nextOpen, details) => {
		if (details.reason === "escape-key" && hasItems && flatFilteredItems.length === 0 && !emptyRef.current) details.allowPropagation();
		onOpenChange?.(nextOpen, details);
		if (details.isCanceled) return;
		if (!nextOpen && actionsRef) details.preventUnmountOnClose();
		if (!nextOpen && queryChangedAfterOpen) {
			if (single) {
				if (!inline) setCloseQuery(query);
				if (query === "") setQueryChangedAfterOpen(false);
			} else if (multiple) {
				if (inline || inputInsidePopup) list.highlightIndex(null, { reason: "none" });
				else setCloseQuery(query);
				setInputValue("", createChangeEventDetails("input-clear", details.event));
			}
		}
		if (!nextOpen && inputInsidePopup && (details.reason === "focus-out" || details.reason === "outside-press")) {
			setTouched(true);
			setFocused(false);
			if (validationMode === "onBlur") validation.commit(selectionMode === "none" ? inputValue : selectedValue);
		}
	});
	const root = usePopupRoot({
		kind: "combobox",
		open: openProp,
		defaultOpen,
		onOpenChange: handleOpenChange,
		onOpenChangeComplete,
		disabled,
		actionsRef
	});
	const latest = React.useRef(root);
	useIsoLayoutEffect(() => {
		latest.current = root;
	});
	const open = root.open;
	const list = useListboxHighlight({
		focus: "virtual",
		active: open || inline,
		stick: "index",
		getScroller: () => listElementRef.current ?? latest.current.popupElement,
		getCount: hasItems || hasFilteredItemsProp ? () => latestItems.current.flatFilteredItems.length : void 0,
		onHighlight: (_index, details) => {
			highlightReason.current = details.reason;
		}
	});
	const { registry } = list;
	const keyboardActive = list.keyboardActive;
	/** The value at `index` of the visible list: the data's when `items` is given, else what the mounted items registered. */
	const valueAt = useStableCallback((index) => {
		if (latestItems.current.hasItems) return latestItems.current.flatFilteredItems[index];
		return registry.getEntries().find((candidate, position) => (candidate.meta.index ?? position) === index)?.meta.value;
	});
	const requested = React.useRef(null);
	const setOpen = useStableCallback((next, details) => {
		if (next === (requested.current ?? latest.current.open)) return;
		latest.current.setOpen(next, details);
		if (details.isCanceled) return;
		requested.current = next;
		queueMicrotask(() => {
			requested.current = null;
		});
	});
	const setInputValue = useStableCallback((next, details) => {
		hadInputClearRef.current = details.reason === "input-clear";
		onInputValueChange?.(next, details);
		if (details.isCanceled) return;
		if (details.reason === "input-change") {
			const nativeEvent = details.event;
			const inputType = nativeEvent.inputType;
			if (nativeEvent.type === "compositionend" || inputType != null && inputType !== "" && inputType !== "insertReplacementText") {
				const hasQuery = next.trim() !== "";
				if (hasQuery) setQueryChangedAfterOpen(true);
				pendingQueryHighlight.current = { hasQuery };
				if (hasQuery && autoHighlightMode && list.activeIndexRef.current == null) list.highlightIndex(0, { reason: "none" });
			}
		}
		setInputValueUnwrapped(next);
	});
	const setSelectedValue = useStableCallback((next, details) => {
		onSelectedValueChange?.(next, details);
		if (details.isCanceled) return;
		setSelectedValueUnwrapped(next);
		if (selectionMode === "none" && (inline || latest.current.popupElement !== null) && fillInputOnItemPress || single && !inputInsidePopupRef.current) setInputValue(labelOf(next, toLabel), createChangeEventDetails(details.reason, details.event));
		if (single && next != null && details.reason !== "input-change" && queryChangedAfterOpen && !inline) setCloseQuery(query);
	});
	const inputInsidePopupRef = React.useRef(inputInsidePopup);
	useIsoLayoutEffect(() => {
		inputInsidePopupRef.current = inputInsidePopup;
	});
	const handleSelection = useStableCallback((event, passedValue) => {
		let itemValue = passedValue;
		if (itemValue === void 0) {
			const index = list.activeIndexRef.current;
			if (index === null) return;
			itemValue = valueAt(index);
		}
		const overrideEvent = selectionEvent.current ?? event;
		selectionEvent.current = null;
		const details = createChangeEventDetails("item-press", overrideEvent);
		const href = (event.target instanceof Element ? event.target : null)?.closest("a")?.getAttribute("href");
		if (href) {
			if (href.startsWith("#")) setOpen(false, details);
			return;
		}
		if (multiple) {
			const current = Array.isArray(selectedValue) ? selectedValue : [];
			const included = selectedValueIncludes(current, itemValue, equal);
			setSelectedValue(included ? removeItem(current, itemValue, equal) : [...current, itemValue], details);
			if (!(inputRef.current ? inputRef.current.value.trim() !== "" : false)) return;
			if (inputInsidePopupRef.current) setInputValue("", createChangeEventDetails("input-clear", details.event));
			else setOpen(false, details);
		} else {
			setSelectedValue(itemValue, details);
			setOpen(false, details);
		}
	});
	const requestSubmit = useStableCallback(() => {
		if (!submitOnItemClick) return;
		const formElement = validation.inputRef.current?.form ?? inputRef.current?.form;
		if (formElement && typeof formElement.requestSubmit === "function") formElement.requestSubmit();
	});
	const handleUnmount = useStableCallback(() => {
		setQueryChangedAfterOpen(false);
		setCloseQuery(null);
		list.highlightIndex(null, { reason: "none" });
		pendingOpenFocus.current = null;
		if (multiple && inputRef.current && inputRef.current.value !== "" && !hadInputClearRef.current) setInputValue("", createChangeEventDetails("input-clear"));
		if (single) {
			if (inputInsidePopupRef.current) {
				if (inputValue !== "") setInputValue("", createChangeEventDetails("input-clear"));
			} else {
				const text = labelOf(selectedValue, toLabel);
				if (inputRef.current && inputRef.current.value !== text) setInputValue(text, createChangeEventDetails(text === "" ? "input-clear" : "none"));
			}
		}
	});
	const wasOpen = React.useRef(false);
	useIsoLayoutEffect(() => {
		if (open) {
			wasOpen.current = true;
			return;
		}
		if (!root.mounted && wasOpen.current) {
			wasOpen.current = false;
			handleUnmount();
		}
	}, [
		open,
		root.mounted,
		handleUnmount
	]);
	const escapes = React.useRef(/* @__PURE__ */ new WeakSet());
	const layerRef = React.useRef(null);
	const regions = useStableCallback(() => [
		...latest.current.regions(),
		inputRef.current,
		inputGroupElement,
		chipsContainerRef.current,
		clearRef.current,
		triggerElement
	].filter((element) => element !== null));
	const layer = useDismissLayer({
		open: open && !inline && !readOnly && !disabled,
		document: root.popupElement?.ownerDocument ?? inputElement?.ownerDocument,
		elements: regions,
		focusOut: true,
		onDismiss: (reason, event) => {
			if (reason === "escape") {
				if (escapes.current.has(event)) return;
				escapes.current.add(event);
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
	const registryValues = registry.entries;
	const notifyHighlight = useStableCallback(onItemHighlighted);
	useIsoLayoutEffect(() => {
		const candidates = hasItems || hasFilteredItemsProp ? flatFilteredItems : registryValues.map((entry) => entry.meta.value);
		const pending = pendingQueryHighlight.current;
		const justTyped = pending !== null;
		if (pending) {
			if (pending.hasQuery) {
				if (autoHighlightMode) list.highlightIndex(0, { reason: "none" });
				awaitingItems.current = autoHighlightMode !== false && candidates.length === 0;
			} else {
				if (autoHighlightMode === "always") list.highlightIndex(0, { reason: "none" });
				awaitingItems.current = false;
			}
			pendingQueryHighlight.current = null;
		}
		if (!open && !inline) {
			if (!justTyped) awaitingItems.current = false;
			return;
		}
		const wanted = pendingOpenFocus.current;
		if (wanted && candidates.length > 0) {
			pendingOpenFocus.current = null;
			const index = wanted === "first" ? 0 : wanted === "last" ? candidates.length - 1 : selectedIndexOf(candidates, selectedValue, {
				multiple,
				equal
			});
			if (index >= 0) list.highlightIndex(index, {
				reason: "keyboard",
				scroll: true
			});
		}
		const active = list.activeIndexRef.current;
		if (active == null) {
			if ((autoHighlightMode === "always" || awaitingItems.current) && candidates.length > 0) {
				awaitingItems.current = false;
				list.highlightIndex(0, { reason: "none" });
				return;
			}
			if (lastHighlight.current !== INITIAL_LAST_HIGHLIGHT) {
				lastHighlight.current = INITIAL_LAST_HIGHLIGHT;
				notifyHighlight(void 0, {
					reason: highlightReason.current,
					event: createGenericEventDetails("none").event,
					index: -1
				});
				highlightReason.current = "none";
			}
			return;
		}
		if (active >= candidates.length) {
			if (lastHighlight.current !== INITIAL_LAST_HIGHLIGHT) {
				lastHighlight.current = INITIAL_LAST_HIGHLIGHT;
				notifyHighlight(void 0, {
					reason: "none",
					event: createGenericEventDetails("none").event,
					index: -1
				});
			}
			list.highlightIndex(null, { reason: "none" });
			return;
		}
		const itemValue = candidates[active];
		const previous = lastHighlight.current.value;
		const same = previous !== NO_ACTIVE_VALUE && (itemValue == null || previous == null ? Object.is(itemValue, previous) : equal(itemValue, previous));
		if (lastHighlight.current.index === active && !same && previous !== NO_ACTIVE_VALUE && !(autoHighlightMode && active === 0) && (!autoHighlightMode || list.keyboardActive.current)) {
			lastHighlight.current = INITIAL_LAST_HIGHLIGHT;
			notifyHighlight(void 0, {
				reason: "none",
				event: createGenericEventDetails("none").event,
				index: -1
			});
			list.highlightIndex(null, { reason: "none" });
			return;
		}
		if (lastHighlight.current.index !== active || !same) {
			lastHighlight.current = {
				value: itemValue,
				index: active
			};
			notifyHighlight(itemValue, {
				reason: highlightReason.current,
				event: createGenericEventDetails("none").event,
				index: active
			});
			highlightReason.current = "none";
		}
	}, [
		list,
		autoHighlightMode,
		hasFilteredItemsProp,
		hasItems,
		flatFilteredItems,
		registryValues,
		inline,
		open,
		selectedValue,
		multiple,
		equal,
		notifyHighlight
	]);
	React.useEffect(() => {
		if (hasItems && autoHighlightMode && flatFilteredItems.length === 0) list.highlightIndex(null, { reason: "none" });
	}, [
		hasItems,
		autoHighlightMode,
		flatFilteredItems.length,
		list
	]);
	const { activeIndexRef, highlightIndex } = list;
	useIsoLayoutEffect(() => {
		if (highlightedValue === void 0 || !open && !inline) return;
		const index = (hasItems || hasFilteredItemsProp ? flatFilteredItems : registryValues.map((entry) => entry.meta.value)).findIndex((candidate) => candidate == null || highlightedValue == null ? Object.is(candidate, highlightedValue) : equal(candidate, highlightedValue));
		if (index >= 0 && activeIndexRef.current !== index) highlightIndex(index, {
			reason: "none",
			scroll: true
		});
	}, [
		highlightedValue,
		open,
		inline,
		hasItems,
		hasFilteredItemsProp,
		flatFilteredItems,
		registryValues,
		equal,
		activeIndexRef,
		highlightIndex
	]);
	const fieldRaw = selectionMode === "none" ? inputValue : selectedValue;
	const fieldStringValue = React.useMemo(() => {
		if (selectionMode === "none") return fieldRaw;
		if (Array.isArray(selectedValue)) return selectedValue.map((value) => stringifyAsValue(value, toValue));
		return stringifyAsValue(selectedValue, toValue);
	}, [
		fieldRaw,
		selectionMode,
		selectedValue,
		toValue
	]);
	const getFieldValue = useStableCallback(() => fieldStringValue);
	const triggerRef = React.useRef(null);
	useIsoLayoutEffect(() => {
		triggerRef.current = triggerElement;
	}, [triggerElement]);
	useRegisterFieldControl(inputInsidePopup ? triggerRef : inputRef, {
		id,
		value: fieldRaw,
		getValue: getFieldValue
	});
	useIsoLayoutEffect(() => {
		if (selectionMode === "none") {
			setFilled(String(inputValue) !== "");
			return;
		}
		setFilled(multiple ? Array.isArray(selectedValue) && selectedValue.length > 0 : selectedValue != null);
	}, [
		setFilled,
		selectionMode,
		inputValue,
		selectedValue,
		multiple
	]);
	useValueChanged(query, () => {
		if (!open || query === "" || query === initialInputValue.current) return;
		setQueryChangedAfterOpen(true);
	});
	useValueChanged(selectedValue, () => {
		if (selectionMode === "none") return;
		clearErrors(name);
		setDirty(selectedValue !== validityData.initialValue);
		if (shouldValidateOnChange()) validation.commit(selectedValue);
		else validation.commit(selectedValue, true);
		if (single && !hasInputValue && !inputInsidePopup) {
			const next = labelOf(selectedValue, toLabel);
			if (inputValue !== next) setInputValue(next, createChangeEventDetails("none"));
		}
	});
	useValueChanged(inputValue, () => {
		if (selectionMode !== "none") return;
		clearErrors(name);
		setDirty(inputValue !== validityData.initialValue);
		if (shouldValidateOnChange()) validation.commit(inputValue);
		else validation.commit(inputValue, true);
	});
	useValueChanged(items, () => {
		if (!single || hasInputValue || inputInsidePopup || queryChangedAfterOpen) return;
		const next = labelOf(selectedValue, toLabel);
		if (inputValue !== next) setInputValue(next, createChangeEventDetails("none"));
	});
	const setInputElement = React.useCallback((element) => {
		inputRef.current = element;
		setInputElementState(element);
	}, []);
	const setInputInsidePopup = React.useCallback((inside) => setInputInsidePopupState(inside), []);
	const setListElement = React.useCallback((element) => {
		listElementRef.current = element;
		setListElementState(element);
	}, []);
	const context = React.useMemo(() => ({
		root,
		id,
		listId,
		labelId,
		setLabelId,
		selectionMode,
		multiple,
		single,
		value: selectedValue,
		hasSelectedValue: selectedValue != null && (multiple && Array.isArray(selectedValue) ? selectedValue.length > 0 : true),
		inputValue: String(inputValue),
		items,
		hasItems,
		filteredItems,
		flatFilteredItems,
		query,
		itemToStringLabel: toLabel,
		itemToStringValue: toValue,
		equal,
		name,
		form,
		disabled,
		readOnly,
		required,
		grid,
		virtualized,
		inline,
		modal,
		openOnInputClick,
		autoHighlight: autoHighlightMode,
		keepHighlight,
		highlightItemOnHover,
		loopFocus,
		homeEndKeys,
		submitOnItemClick,
		autoComplete,
		hasInputValue,
		list,
		registry,
		inputElement,
		inputRef,
		setInputElement,
		inputInsidePopup,
		setInputInsidePopup,
		inputGroupElement,
		setInputGroupElement,
		triggerElement,
		setTriggerElement,
		popupSide,
		setPopupSide,
		layer,
		chipsContainerRef,
		clearRef,
		emptyRef,
		listElement,
		setListElement,
		keyboardActive,
		selectionEvent,
		setOpen,
		setInputValue,
		setSelectedValue,
		handleSelection,
		requestSubmit,
		valueAt,
		pendingOpenFocus,
		escapeFromReact,
		onOpenChangeComplete
	}), [
		root,
		id,
		listId,
		labelId,
		selectionMode,
		multiple,
		single,
		selectedValue,
		inputValue,
		items,
		hasItems,
		filteredItems,
		flatFilteredItems,
		query,
		toLabel,
		toValue,
		equal,
		name,
		form,
		disabled,
		readOnly,
		required,
		grid,
		virtualized,
		inline,
		modal,
		openOnInputClick,
		autoHighlightMode,
		keepHighlight,
		highlightItemOnHover,
		loopFocus,
		homeEndKeys,
		submitOnItemClick,
		autoComplete,
		hasInputValue,
		list,
		registry,
		inputElement,
		setInputElement,
		inputInsidePopup,
		setInputInsidePopup,
		inputGroupElement,
		triggerElement,
		listElement,
		setListElement,
		popupSide,
		layer,
		keyboardActive,
		setOpen,
		setInputValue,
		setSelectedValue,
		handleSelection,
		requestSubmit,
		valueAt,
		escapeFromReact,
		onOpenChangeComplete
	]);
	const hasMultipleSelection = multiple && Array.isArray(selectedValue) && selectedValue.length > 0;
	const hiddenInputName = multiple || selectionMode === "none" ? void 0 : name;
	const hiddenInputs = React.useMemo(() => {
		if (!multiple || !Array.isArray(selectedValue) || !name) return null;
		return selectedValue.map((value) => {
			const serialized = stringifyAsValue(value, toValue);
			return /* @__PURE__ */ jsx("input", {
				type: "hidden",
				form,
				name,
				value: serialized,
				disabled
			}, serialized);
		});
	}, [
		multiple,
		selectedValue,
		form,
		name,
		toValue,
		disabled
	]);
	const serializedValue = Array.isArray(fieldRaw) ? "" : stringifyAsValue(fieldRaw, toValue);
	const hiddenInputRef = useMergedRefs(inputRefProp, validation.inputRef);
	return /* @__PURE__ */ jsx(PopupRootProvider, {
		value: root,
		children: /* @__PURE__ */ jsxs(ComboboxContext.Provider, {
			value: context,
			children: [
				children,
				/* @__PURE__ */ jsx("input", {
					...validation.getInputValidationProps({
						onFocus() {
							if (inputInsidePopupRef.current) {
								triggerElement?.focus();
								return;
							}
							(inputRef.current ?? triggerElement)?.focus();
						},
						onChange(event) {
							if (event.nativeEvent.defaultPrevented) return;
							const next = event.currentTarget.value;
							const details = createChangeEventDetails("none", event.nativeEvent);
							if (multiple) return;
							if (selectionMode === "none") {
								setDirty(next !== validityData.initialValue);
								setInputValue(next, details);
								if (shouldValidateOnChange()) validation.commit(next);
								return;
							}
							const match = (latestItems.current.hasItems ? latestItems.current.flatFilteredItems : registry.getEntries().map((entry) => entry.meta.value)).find((candidate) => stringifyAsValue(candidate, toValue).toLowerCase() === next.toLowerCase() || labelOf(candidate, toLabel).toLowerCase() === next.toLowerCase());
							if (match != null) {
								setDirty(match !== validityData.initialValue);
								setSelectedValue(match, details);
								if (shouldValidateOnChange()) validation.commit(match);
							}
						}
					}),
					id: id && hiddenInputName == null ? `${id}-hidden-input` : void 0,
					form,
					name: hiddenInputName,
					autoComplete: formAutoComplete,
					disabled,
					required: required && !hasMultipleSelection,
					readOnly,
					value: serializedValue,
					ref: hiddenInputRef,
					style: hiddenInputName ? visuallyHiddenInput : visuallyHidden,
					tabIndex: -1,
					"aria-hidden": true,
					suppressHydrationWarning: true
				}),
				hiddenInputs
			]
		})
	});
}
if (process.env.NODE_ENV !== "production") AriaCombobox.displayName = "AriaCombobox";
//#endregion
export { AriaCombobox };
