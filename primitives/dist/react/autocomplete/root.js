"use client";
import { autocompleteModeFlags, createCollatorItemFilter, createListboxFilter, inlineCompletionText } from "../../core/listbox.js";
import { useStableCallback } from "../useStableCallback.js";
import { useComboboxContext } from "../combobox/context.js";
import { AriaCombobox } from "../combobox/aria-combobox.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/autocomplete/root.tsx
/** Groups all parts of the autocomplete. Doesn't render its own HTML element. */
function AutocompleteRoot(props) {
	const { openOnInputClick = false, value, defaultValue, onValueChange, mode = "list", itemToStringValue, onItemHighlighted, ...other } = props;
	const flags = autocompleteModeFlags(mode);
	const staticItems = !flags.filtered;
	const isControlled = value !== void 0;
	const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
	const [inlineInputValue, setInlineInputValue] = React.useState("");
	React.useEffect(() => {
		if (isControlled) setInlineInputValue("");
	}, [value, isControlled]);
	let resolvedInputValue;
	if (flags.inline && inlineInputValue !== "") resolvedInputValue = inlineInputValue;
	else if (isControlled) resolvedInputValue = value ?? "";
	else resolvedInputValue = internalValue;
	const handleValueChange = useStableCallback((next, details) => {
		setInlineInputValue("");
		if (!isControlled) setInternalValue(next);
		onValueChange?.(next, details);
	});
	const collator = React.useMemo(() => createListboxFilter(), []);
	const baseFilter = React.useMemo(() => {
		if (other.filter !== void 0) return other.filter;
		return createCollatorItemFilter(collator, itemToStringValue);
	}, [
		other.filter,
		collator,
		itemToStringValue
	]);
	const typed = String(isControlled ? value : internalValue).trim();
	const resolvedFilter = React.useMemo(() => {
		if (mode !== "both") return staticItems ? null : baseFilter;
		if (baseFilter === null) return null;
		return (item, _query, toString) => baseFilter(item, typed, toString);
	}, [
		baseFilter,
		mode,
		typed,
		staticItems
	]);
	const handleItemHighlighted = useStableCallback((highlighted, details) => {
		onItemHighlighted?.(highlighted, details);
		if (details.reason === "pointer") return;
		if (flags.inline) setInlineInputValue(inlineCompletionText(highlighted, itemToStringValue));
		else setInlineInputValue("");
	});
	return /* @__PURE__ */ jsx(AriaCombobox, {
		...other,
		itemToStringLabel: itemToStringValue,
		openOnInputClick,
		selectionMode: "none",
		fillInputOnItemPress: true,
		filter: resolvedFilter,
		autoComplete: mode,
		inputValue: resolvedInputValue,
		defaultInputValue: defaultValue,
		onInputValueChange: handleValueChange,
		onItemHighlighted: handleItemHighlighted
	});
}
if (process.env.NODE_ENV !== "production") AutocompleteRoot.displayName = "AutocompleteRoot";
/** The text of the autocomplete as a node (a preview of what is typed). Renders no element of its own. */
function AutocompleteValue(props) {
	const { children } = props;
	const { inputValue } = useComboboxContext("Autocomplete.Value");
	let result = null;
	if (typeof children === "function") result = children(String(inputValue));
	else if (children != null) result = children;
	else result = inputValue;
	return /* @__PURE__ */ jsx(React.Fragment, { children: result });
}
if (process.env.NODE_ENV !== "production") AutocompleteValue.displayName = "AutocompleteValue";
//#endregion
export { AutocompleteRoot, AutocompleteValue };
