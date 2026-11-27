"use client";
import { COMBOBOX_ITEM_CLASS, COMBOBOX_LABEL_CLASS, COMBOBOX_LIST_CLASS, COMBOBOX_MESSAGE_CLASS, COMBOBOX_POPUP_CLASS, COMBOBOX_READONLY_CLASS, POPUP_BACKDROP_CLASS, cn } from "./utils.js";
import { Highlight } from "./highlight.js";
import { inputClassName } from "./input.js";
import { InputGroup, InputGroupAddon, InputGroupButton } from "./input-group.js";
import { Autocomplete as Autocomplete$1 } from "@kitora/primitives/react";
import { ChevronDownIcon, XIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/autocomplete.tsx
/** An autocomplete root: the text, the open state, the suggestions. Renders no element. */
function Autocomplete(props) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Root, { ...props });
}
/** The text as a node (a preview of what is typed). Renders no element. */
function AutocompleteValue(props) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Value, { ...props });
}
/** A button that opens the suggestions. Inside `AutocompleteInput` (`showTrigger`) it is an icon button of the group. */
function AutocompleteTrigger({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(Autocomplete$1.Trigger, {
		"data-slot": "autocomplete-trigger",
		className: cn("[&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(ChevronDownIcon, {
			"data-slot": "autocomplete-trigger-icon",
			className: "pointer-events-none size-4 text-muted-foreground"
		})]
	});
}
/** Empties the text and keeps focus in the input; it is there only while there is text. */
function AutocompleteClear({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Clear, {
		"data-slot": "autocomplete-clear",
		"aria-label": "Clear",
		render: /* @__PURE__ */ jsx(InputGroupButton, {
			variant: "ghost",
			size: "icon-xs"
		}),
		className: cn(className),
		...props,
		children: /* @__PURE__ */ jsx(XIcon, { className: "pointer-events-none" })
	});
}
/**
* The input, in a group the popup is anchored to. `showTrigger` puts a chevron button at the end, `showClear` a clear button (which replaces the chevron while there
* is text); `children` go in the group after them. `className` is the group's. Give the input its own `aria-label`, or a `Field.Label`.
*/
function AutocompleteInput({ className, inputClassName: inputClassName$1, children, disabled = false, showTrigger = false, showClear = false, triggerLabel = "Show suggestions", clearLabel = "Clear", ...props }) {
	const hasButtons = showTrigger || showClear;
	return /* @__PURE__ */ jsxs(Autocomplete$1.InputGroup, {
		render: /* @__PURE__ */ jsx(InputGroup, { className: cn(COMBOBOX_READONLY_CLASS, className) }),
		children: [
			/* @__PURE__ */ jsx(Autocomplete$1.Input, {
				"data-slot": "input-group-control",
				disabled,
				className: cn(inputClassName, "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 focus-visible:inset-shadow-none disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", inputClassName$1),
				...props
			}),
			hasButtons ? /* @__PURE__ */ jsxs(InputGroupAddon, {
				align: "inline-end",
				children: [showTrigger ? /* @__PURE__ */ jsx(Autocomplete$1.Trigger, {
					"data-slot": "autocomplete-trigger",
					"aria-label": triggerLabel,
					disabled,
					render: /* @__PURE__ */ jsx(InputGroupButton, {
						size: "icon-xs",
						variant: "ghost",
						className: "group-has-data-[slot=autocomplete-clear]/input-group:hidden group-data-readonly/input-group:hidden data-pressed:bg-transparent aria-invalid:border-transparent aria-invalid:ring-0"
					}),
					children: /* @__PURE__ */ jsx(ChevronDownIcon, {
						"data-slot": "autocomplete-trigger-icon",
						className: "pointer-events-none size-4 text-muted-foreground"
					})
				}) : null, showClear ? /* @__PURE__ */ jsx(AutocompleteClear, {
					disabled,
					"aria-label": clearLabel,
					className: "group-data-readonly/input-group:hidden"
				}) : null]
			}) : null,
			children
		]
	});
}
/** An overlay behind the popup (`backdrop` on `AutocompleteContent` adds it). */
function AutocompleteBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Backdrop, {
		"data-slot": "autocomplete-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/** The popup: portal, positioner and popup, as wide as the input group it is anchored to. Put an `AutocompleteList` in it. */
function AutocompleteContent({ className, side = "bottom", sideOffset = 4, align = "start", alignOffset = 0, anchor, container, backdrop = false, ...props }) {
	return /* @__PURE__ */ jsxs(Autocomplete$1.Portal, {
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(AutocompleteBackdrop, {}) : null, /* @__PURE__ */ jsx(Autocomplete$1.Positioner, {
			side,
			sideOffset,
			align,
			alignOffset,
			anchor,
			className: "isolate z-50",
			children: /* @__PURE__ */ jsx(Autocomplete$1.Popup, {
				"data-slot": "autocomplete-content",
				className: cn(COMBOBOX_POPUP_CLASS, className),
				...props
			})
		})]
	});
}
/** The list the input controls (`role="listbox"`); give it a function of a suggestion to render the filtered `items`. It scrolls when it is taller than the room. */
function AutocompleteList({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.List, {
		"data-slot": "autocomplete-list",
		className: cn(COMBOBOX_LIST_CLASS, className),
		...props
	});
}
/** One suggestion. The highlight is `data-highlighted`; choosing it puts its text in the input. */
function AutocompleteItem({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Item, {
		"data-slot": "autocomplete-item",
		className: cn(COMBOBOX_ITEM_CLASS, "pe-1.5", className),
		...props
	});
}
/**
* A suggestion's text with the typed query marked (`@kitora/ui/highlight`): `<AutocompleteItem value={x}><AutocompleteItemText>{x}</AutocompleteItemText></AutocompleteItem>`.
* The query is the input's current text, read from the root; pass `query` to mark something else (a server's match, the query before an inline completion
* rewrote the input in `both` / `inline` mode). The marks are presentational: the option's accessible name stays its full text.
*/
function AutocompleteItemText({ children, query, ...props }) {
	if (query !== void 0) return /* @__PURE__ */ jsx(Highlight, {
		text: children,
		query,
		...props
	});
	return /* @__PURE__ */ jsx(Autocomplete$1.Value, { children: (text) => /* @__PURE__ */ jsx(Highlight, {
		text: children,
		query: text,
		...props
	}) });
}
/** A group of suggestions under one `AutocompleteLabel`. */
function AutocompleteGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Group, {
		"data-slot": "autocomplete-group",
		className: cn(className),
		...props
	});
}
/** A group's heading (an `Autocomplete.GroupLabel`): it names the group. */
function AutocompleteLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.GroupLabel, {
		"data-slot": "autocomplete-label",
		className: cn(COMBOBOX_LABEL_CLASS, className),
		...props
	});
}
/** Renders the filtered suggestions of a group (or of the list): give it a function of a suggestion. Renders no element. */
function AutocompleteCollection(props) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Collection, { ...props });
}
/** Its children show only while no suggestion matches (a live region that is always in the document, so the text is announced when it appears). */
function AutocompleteEmpty({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Empty, {
		"data-slot": "autocomplete-empty",
		className: cn(COMBOBOX_MESSAGE_CLASS, className),
		...props
	});
}
/** A message a screen reader announces politely: "Searching…", a count. */
function AutocompleteStatus({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Status, {
		"data-slot": "autocomplete-status",
		className: cn(COMBOBOX_MESSAGE_CLASS, className),
		...props
	});
}
/** A thin rule between suggestions or groups. */
function AutocompleteSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete$1.Separator, {
		"data-slot": "autocomplete-separator",
		className: cn("-mx-1 my-1 h-px bg-border", className),
		...props
	});
}
/** The bare collator matchers (`contains`, `startsWith`, `endsWith`, `exact`), for a list that filters `items` itself and hands them to the root's `filteredItems`. */
const useAutocompleteFilter = Autocomplete$1.useFilter;
/** The suggestions the root listed after filtering (groups when `items` are groups); call it inside the root. */
const useAutocompleteFilteredItems = Autocomplete$1.useFilteredItems;
//#endregion
export { Autocomplete, AutocompleteBackdrop, AutocompleteClear, AutocompleteCollection, AutocompleteContent, AutocompleteEmpty, AutocompleteGroup, AutocompleteInput, AutocompleteItem, AutocompleteItemText, AutocompleteLabel, AutocompleteList, AutocompleteSeparator, AutocompleteStatus, AutocompleteTrigger, AutocompleteValue, useAutocompleteFilter, useAutocompleteFilteredItems };
