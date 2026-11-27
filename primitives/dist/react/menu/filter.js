"use client";
import { menuMoveIndex } from "../../core/menu.js";
import { createListboxFilter } from "../../core/listbox.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import { MenuFilterProviderContext, MenuFilterSlotsContext } from "./filter-context.js";
import { useMenuPartsContext as useMenuContext } from "./menu.js";
import * as React from "react";
import { createPortal } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/menu/filter.tsx
/** Makes the `Menu.Root` (or `SubmenuRoot`) inside it searchable. Renders no element of its own. */
function MenuFilterProvider(props) {
	const { value, defaultValue = "", onValueChange, autoHighlight = false, filter, locale, children } = props;
	const [query, setQueryState] = useControlled({
		controlled: value,
		default: defaultValue,
		name: "Menu.FilterProvider"
	});
	const inputRef = React.useRef(null);
	const virtual = React.useRef(false);
	const report = useStableCallback(onValueChange);
	const setQuery = useStableCallback((next, reason, event) => {
		const details = createChangeEventDetails(reason, event);
		report(next, details);
		if (details.isCanceled) return;
		setQueryState(next);
	});
	const setInputElement = React.useCallback((element) => {
		inputRef.current = element;
		if (!element) virtual.current = false;
	}, []);
	const matcher = filter === void 0 ? createListboxFilter({ locale }) : null;
	const matches = React.useCallback((text) => {
		if (query === "" || filter === null) return true;
		if (filter) return filter(text, query);
		return matcher.contains(text, query);
	}, [
		query,
		filter,
		matcher
	]);
	const contextValue = React.useMemo(() => ({
		query,
		setQuery,
		autoHighlight,
		matches,
		inputRef,
		setInputElement,
		virtual
	}), [
		query,
		setQuery,
		autoHighlight,
		matches,
		setInputElement
	]);
	return /* @__PURE__ */ jsx(MenuFilterProviderContext.Provider, {
		value: contextValue,
		children
	});
}
if (process.env.NODE_ENV !== "production") MenuFilterProvider.displayName = "MenuFilterProvider";
/** The matchers `Menu.FilterProvider` uses by default: `Intl.Collator` comparison (accent, case and punctuation insensitive). */
function useMenuFilter(options = {}) {
	return createListboxFilter(options);
}
function useFilteredMenu(part) {
	const menu = useMenuContext(part);
	if (!menu.filter) throw new Error(`kitora: <${part}> must be inside a <Menu.FilterProvider> around the menu's Root.`);
	const slots = React.useContext(MenuFilterSlotsContext);
	return {
		menu,
		filter: menu.filter,
		slots
	};
}
/** The filter's text box. Renders an `<input type="search">` above the menu's items. */
function MenuInput(componentProps) {
	const { ref, ...rest } = componentProps;
	const { menu, filter, slots } = useFilteredMenu("Menu.Input");
	const highlightedId = menu.highlighted?.id || void 0;
	const move = (step, event) => {
		event.preventDefault();
		const entries = menu.registry.getEntries();
		const current = entries.findIndex((entry) => entry.element === menu.highlighted);
		const next = current < 0 ? step === "next" ? 0 : entries.length - 1 : menuMoveIndex(step, current, {
			count: entries.length,
			loop: true
		});
		const target = next !== null ? entries[next]?.element : void 0;
		if (!target) return;
		menu.highlight(target, false);
		target.scrollIntoView?.({ block: "nearest" });
	};
	const onKeyDown = (event) => {
		const native = event.nativeEvent;
		if (native.isComposing) return;
		switch (event.key) {
			case "ArrowDown":
				move("next", event);
				return;
			case "ArrowUp":
				move("prev", event);
				return;
			case "Enter": {
				const item = menu.highlighted;
				if (!item || event.repeat) return;
				event.preventDefault();
				item.click();
				return;
			}
			case "Tab": {
				const trigger = menu.root.triggerElement;
				menu.close(createChangeEventDetails("focus-out", native));
				if (trigger) trigger.focus();
				if (event.shiftKey || !trigger) event.preventDefault();
				return;
			}
			default: return;
		}
	};
	const state = { value: filter.query };
	const element = useRenderElement("input", componentProps, {
		state,
		ref: [ref, filter.setInputElement],
		props: [{
			type: "search",
			value: filter.query,
			autoComplete: "off",
			autoCorrect: "off",
			spellCheck: false,
			"aria-autocomplete": "list",
			"aria-controls": slots?.listId,
			"aria-activedescendant": highlightedId,
			onChange(event) {
				const next = event.currentTarget.value;
				filter.setQuery(next, next === "" ? "input-clear" : "input-change", event.nativeEvent);
			},
			onFocus() {
				filter.virtual.current = true;
				menu.markFocus();
			},
			onBlur() {
				filter.virtual.current = false;
			},
			onKeyDown
		}, omitRenderProps(rest)]
	});
	return slots?.header ? createPortal(element, slots.header) : null;
}
if (process.env.NODE_ENV !== "production") MenuInput.displayName = "MenuInput";
/** Clears the filter's text and returns focus to the input. Renders a `<button>`, only while there is text. */
function MenuClear(componentProps) {
	const { ref, ...rest } = componentProps;
	const { filter, slots } = useFilteredMenu("Menu.Clear");
	const state = { value: filter.query };
	const element = useRenderElement("button", componentProps, {
		state,
		ref,
		enabled: filter.query !== "",
		props: [{
			type: "button",
			onClick(event) {
				filter.setQuery("", "clear-press", event.nativeEvent);
				filter.inputRef.current?.focus();
			}
		}, omitRenderProps(rest)]
	});
	if (!element) return null;
	return slots?.header ? createPortal(element, slots.header) : null;
}
if (process.env.NODE_ENV !== "production") MenuClear.displayName = "MenuClear";
/** The message shown while no item matches. Renders a `<div role="status">` below the list, only while it is empty. */
function MenuEmpty(componentProps) {
	const { ref, ...rest } = componentProps;
	const { menu, filter, slots } = useFilteredMenu("Menu.Empty");
	const state = { value: filter.query };
	const element = useRenderElement("div", componentProps, {
		state,
		ref,
		enabled: menu.registry.entries.length === 0,
		props: [{ role: "status" }, omitRenderProps(rest)]
	});
	if (!element) return null;
	return slots?.footer ? createPortal(element, slots.footer) : null;
}
if (process.env.NODE_ENV !== "production") MenuEmpty.displayName = "MenuEmpty";
//#endregion
export { MenuClear, MenuEmpty, MenuFilterProvider, MenuInput, useMenuFilter };
