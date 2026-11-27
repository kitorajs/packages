"use client";
import { findItemIndex, isValueSelected } from "../../core/listbox.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useId as useId$1 } from "../useId.js";
import { ComboboxGroupCollectionContext, ComboboxGroupContext, ComboboxItemContext, ComboboxRowContext, useComboboxContext } from "./context.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/combobox/list-parts.tsx
/** An individual item in the list. Renders a `<div role="option">` (`gridcell` inside a `Row`). */
const ComboboxItem = /* @__PURE__ */ React.memo(function ComboboxItem(componentProps) {
	const { value: itemValue = null, index: indexProp, label, disabled = false, nativeButton = false, id: idProp, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Item");
	const { list, registry } = combobox;
	const isRow = React.useContext(ComboboxRowContext);
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const didPointerDown = React.useRef(false);
	const selectable = combobox.selectionMode !== "none";
	const explicitIndex = indexProp ?? (combobox.virtualized ? findItemIndex(combobox.flatFilteredItems, itemValue, combobox.equal) : void 0);
	const meta = React.useMemo(() => ({
		value: itemValue,
		label,
		disabled,
		index: explicitIndex
	}), [
		itemValue,
		label,
		disabled,
		explicitIndex
	]);
	const { register } = registry;
	useIsoLayoutEffect(() => element ? register(element, meta) : void 0, [
		element,
		register,
		meta
	]);
	const index = explicitIndex ?? list.positionOf(element);
	const selected = selectable && isValueSelected(combobox.value, itemValue, {
		multiple: combobox.multiple,
		equal: combobox.equal
	});
	const highlighted = index >= 0 && list.activeIndex === index;
	const latest = React.useRef({
		combobox,
		disabled,
		itemValue,
		explicitIndex
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			combobox,
			disabled,
			itemValue,
			explicitIndex
		};
	});
	const currentIndex = (el) => latest.current.explicitIndex ?? list.indexOf(el);
	const commit = (event) => {
		const { combobox: current, itemValue: value } = latest.current;
		const select = () => current.handleSelection(event, value);
		if (current.submitOnItemClick) {
			flushSync(select);
			current.requestSubmit();
		} else select();
	};
	const state = {
		disabled,
		selected,
		highlighted
	};
	const contextValue = React.useMemo(() => ({ selected }), [selected]);
	const rendered = useRenderElement("div", componentProps, {
		state,
		ref: [ref, setElement],
		props: [{
			id,
			role: isRow ? "gridcell" : "option",
			"aria-selected": selectable ? selected : void 0,
			"aria-disabled": disabled || void 0,
			...nativeButton ? { type: "button" } : null,
			onPointerDownCapture(event) {
				didPointerDown.current = true;
				event.preventDefault();
			},
			onMouseDown(event) {
				event.preventDefault();
			},
			onClick(event) {
				didPointerDown.current = false;
				if (latest.current.disabled || combobox.readOnly) return;
				commit(event.nativeEvent);
			},
			onMouseUp(event) {
				const startedHere = didPointerDown.current;
				didPointerDown.current = false;
				if (latest.current.disabled || combobox.readOnly || event.button !== 0 || startedHere || !highlighted) return;
				commit(event.nativeEvent);
			},
			onMouseMove(event) {
				combobox.keyboardActive.current = false;
				if (!combobox.highlightItemOnHover) return;
				const at = currentIndex(event.currentTarget);
				if (at >= 0 && list.activeIndexRef.current !== at) list.highlightIndex(at, { reason: "pointer" });
			},
			onPointerLeave(event) {
				if (event.pointerType !== "mouse" || combobox.keepHighlight || !combobox.highlightItemOnHover) return;
				if (list.activeIndexRef.current === currentIndex(event.currentTarget)) list.highlightIndex(null, { reason: "pointer" });
			}
		}, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(ComboboxItemContext.Provider, {
		value: contextValue,
		children: rendered
	});
});
if (process.env.NODE_ENV !== "production") ComboboxItem.displayName = "ComboboxItem";
const INDICATOR_MAPPING = transitionStatusMapping;
/** Indicates whether the item is selected. Renders a `<span>`. */
function ComboboxItemIndicator(props) {
	const { keepMounted = false, ref, children, ...rest } = props;
	const item = React.useContext(ComboboxItemContext);
	if (!item) throw new Error("kitora: <Combobox.ItemIndicator> must be used within <Combobox.Item>.");
	const presence = usePresence(item.selected);
	const mounted = item.selected || keepMounted || presence.mounted;
	const state = {
		selected: item.selected,
		transitionStatus: transitionStatusOfPresence(presence.state)
	};
	return useRenderElement("span", props, {
		state,
		ref: [ref, presence.ref],
		props: [{
			"aria-hidden": true,
			children: children ?? "✔️"
		}, omitRenderProps(rest)],
		stateAttributesMapping: INDICATOR_MAPPING,
		enabled: mounted
	});
}
if (process.env.NODE_ENV !== "production") ComboboxItemIndicator.displayName = "ComboboxItemIndicator";
/** Groups related items with a label. Renders a `<div role="group">`. */
function ComboboxGroup(componentProps) {
	const { items, ref, ...rest } = componentProps;
	const [labelId, setLabelId] = React.useState(void 0);
	const value = React.useMemo(() => ({ setLabelId }), []);
	const element = useRenderElement("div", componentProps, {
		ref,
		props: [{
			role: "group",
			"aria-labelledby": labelId
		}, omitRenderProps(rest)]
	});
	const wrapped = /* @__PURE__ */ jsx(ComboboxGroupContext.Provider, {
		value,
		children: element
	});
	return items ? /* @__PURE__ */ jsx(ComboboxGroupCollectionContext.Provider, {
		value: { items },
		children: wrapped
	}) : wrapped;
}
if (process.env.NODE_ENV !== "production") ComboboxGroup.displayName = "ComboboxGroup";
/** An accessible label that is automatically associated with its parent group. Renders a `<div>`. */
function ComboboxGroupLabel(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const group = React.useContext(ComboboxGroupContext);
	if (!group) throw new Error("kitora: <Combobox.GroupLabel> must be used within <Combobox.Group>.");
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
if (process.env.NODE_ENV !== "production") ComboboxGroupLabel.displayName = "ComboboxGroupLabel";
/** Renders the items to list with a function: the root's filtered items, or (inside a `Combobox.Group` with `items`) that group's. Renders no element. */
function ComboboxCollection(props) {
	const { children } = props;
	const combobox = useComboboxContext("Combobox.Collection");
	const group = React.useContext(ComboboxGroupCollectionContext);
	const toRender = group ? group.items : combobox.filteredItems;
	return /* @__PURE__ */ jsx(React.Fragment, { children: toRender.map(children) });
}
if (process.env.NODE_ENV !== "production") ComboboxCollection.displayName = "ComboboxCollection";
/** A row of a grid list (the root's `grid`): its items are cells and the arrow keys move along it. Renders a `<div role="row">`. */
function ComboboxRow(componentProps) {
	const { ref, ...rest } = componentProps;
	const element = useRenderElement("div", componentProps, {
		ref,
		props: [{ role: "row" }, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(ComboboxRowContext.Provider, {
		value: true,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ComboboxRow.displayName = "ComboboxRow";
/**
* A line between groups of items. Renders a `<div>`. Base UI's is the plain `Separator` (`role="separator"`), which ARIA does not allow inside a listbox (its children are
* options and groups: axe reports `aria-required-children`), so this one is presentational, as `Select.Separator` is.
*/
function ComboboxSeparator(componentProps) {
	const { orientation = "horizontal", ref, ...rest } = componentProps;
	return useRenderElement("div", componentProps, {
		state: { orientation },
		ref,
		props: [{ role: "presentation" }, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxSeparator.displayName = "ComboboxSeparator";
//#endregion
export { ComboboxCollection, ComboboxGroup, ComboboxGroupLabel, ComboboxItem, ComboboxItemIndicator, ComboboxRow, ComboboxSeparator };
