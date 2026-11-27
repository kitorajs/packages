"use client";
import { COMBOBOX_ITEM_CLASS, COMBOBOX_LABEL_CLASS, COMBOBOX_LIST_CLASS, COMBOBOX_MESSAGE_CLASS, COMBOBOX_POPUP_CLASS, COMBOBOX_READONLY_CLASS, POPUP_BACKDROP_CLASS, cn } from "./utils.js";
import { Button } from "./button.js";
import { Highlight } from "./highlight.js";
import { inputClassName } from "./input.js";
import { InputGroup, InputGroupAddon, InputGroupButton } from "./input-group.js";
import { Autocomplete, Combobox as Combobox$1 } from "@kitora/primitives/react";
import * as React from "react";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/combobox.tsx
/** A combobox root: the value, the typed text, the open state, the items. Renders no element. */
function Combobox(props) {
	return /* @__PURE__ */ jsx(Combobox$1.Root, { ...props });
}
/** The chosen value as text, for a combobox that shows it outside the input (a trigger button). Renders no element. */
function ComboboxValue(props) {
	return /* @__PURE__ */ jsx(Combobox$1.Value, { ...props });
}
/** The button that opens the popup: a chevron by default. Inside `ComboboxInput` (`showTrigger`) it is an icon button of the group. */
function ComboboxTrigger({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(Combobox$1.Trigger, {
		"data-slot": "combobox-trigger",
		className: cn("[&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(ChevronDownIcon, {
			"data-slot": "combobox-trigger-icon",
			className: "pointer-events-none size-4 text-muted-foreground"
		})]
	});
}
/** Empties the text and the value and keeps focus in the input; it is there only while there is something to clear. */
function ComboboxClear({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Clear, {
		"data-slot": "combobox-clear",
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
* The input, in a group the popup is anchored to. `showTrigger` (default) puts a chevron button at the end, `showClear` a clear button (which replaces the chevron
* while there is something to clear); `children` go in the group after them. `className` is the group's. Give the input its own `aria-label`, or a `Field.Label`.
*/
function ComboboxInput({ className, inputClassName: inputClassName$1, children, disabled = false, showTrigger = true, showClear = false, triggerLabel = "Show suggestions", clearLabel = "Clear", ...props }) {
	return /* @__PURE__ */ jsxs(Combobox$1.InputGroup, {
		render: /* @__PURE__ */ jsx(InputGroup, { className: cn(COMBOBOX_READONLY_CLASS, className) }),
		children: [
			/* @__PURE__ */ jsx(Combobox$1.Input, {
				"data-slot": "input-group-control",
				disabled,
				className: cn(inputClassName, "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 focus-visible:inset-shadow-none disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", inputClassName$1),
				...props
			}),
			/* @__PURE__ */ jsxs(InputGroupAddon, {
				align: "inline-end",
				children: [showTrigger ? /* @__PURE__ */ jsx(Combobox$1.Trigger, {
					"data-slot": "combobox-trigger",
					"aria-label": triggerLabel,
					disabled,
					render: /* @__PURE__ */ jsx(InputGroupButton, {
						size: "icon-xs",
						variant: "ghost",
						className: "group-has-data-[slot=combobox-clear]/input-group:hidden group-data-readonly/input-group:hidden data-pressed:bg-transparent aria-invalid:border-transparent aria-invalid:ring-0"
					}),
					children: /* @__PURE__ */ jsx(ChevronDownIcon, {
						"data-slot": "combobox-trigger-icon",
						className: "pointer-events-none size-4 text-muted-foreground"
					})
				}) : null, showClear ? /* @__PURE__ */ jsx(ComboboxClear, {
					disabled,
					"aria-label": clearLabel,
					className: "group-data-readonly/input-group:hidden"
				}) : null]
			}),
			children
		]
	});
}
/** An overlay behind the popup (`backdrop` on `ComboboxContent` adds it). */
function ComboboxBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Backdrop, {
		"data-slot": "combobox-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/**
* The popup: portal, positioner and popup, as wide as what it is anchored to (the input group, the chips box with `anchor`, or the trigger when the search box is
* in the popup). Put a `ComboboxList` in it (and, for a search box in the popup, a `ComboboxInput` before the list).
*/
function ComboboxContent({ className, side = "bottom", sideOffset = 4, align = "start", alignOffset = 0, anchor, container, backdrop = false, ...props }) {
	return /* @__PURE__ */ jsxs(Combobox$1.Portal, {
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(ComboboxBackdrop, {}) : null, /* @__PURE__ */ jsx(Combobox$1.Positioner, {
			side,
			sideOffset,
			align,
			alignOffset,
			anchor,
			className: "isolate z-50",
			children: /* @__PURE__ */ jsx(Combobox$1.Popup, {
				"data-slot": "combobox-content",
				"data-chips": anchor ? "true" : void 0,
				className: cn(COMBOBOX_POPUP_CLASS, className),
				...props
			})
		})]
	});
}
/** The list the input controls (`role="listbox"`); give it a function of an item to render the filtered `items`. It scrolls when it is taller than the room. */
function ComboboxList({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.List, {
		"data-slot": "combobox-list",
		className: cn(COMBOBOX_LIST_CLASS, className),
		...props
	});
}
/** One option in the combobox's list, with a check mark at the end while it is selected. */
function ComboboxItem({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(Combobox$1.Item, {
		"data-slot": "combobox-item",
		className: cn(COMBOBOX_ITEM_CLASS, "ps-[var(--dk-menu-check-pl,calc(var(--spacing)*1.5))] pe-[var(--dk-menu-check-pr,calc(var(--spacing)*8))]", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(Combobox$1.ItemIndicator, {
			render: /* @__PURE__ */ jsx("span", {
				"data-slot": "combobox-item-indicator",
				className: "pointer-events-none absolute start-[var(--dk-menu-check-left,auto)] end-[var(--dk-menu-check-right,calc(var(--spacing)*2))] flex size-4 items-center justify-center"
			}),
			children: /* @__PURE__ */ jsx(CheckIcon, { className: "pointer-events-none" })
		})]
	});
}
/**
* The text of an item with the typed query marked (`@kitora/ui/highlight`): `<ComboboxItem value={x}><ComboboxItemText>{x}</ComboboxItemText></ComboboxItem>`.
* The query is the input's current text, read from the root; pass `query` to mark something else (a server's match, the query before an inline completion).
* The marks are presentational: the option's accessible name stays its full text.
*/
function ComboboxItemText({ children, query, ...props }) {
	if (query !== void 0) return /* @__PURE__ */ jsx(Highlight, {
		text: children,
		query,
		...props
	});
	return /* @__PURE__ */ jsx(Autocomplete.Value, { children: (text) => /* @__PURE__ */ jsx(Highlight, {
		text: children,
		query: text,
		...props
	}) });
}
/**
* A row of a grid list (a `grid` root, the primitives' `Combobox.Row`, `role="row"`): its items are cells, ←/→ move along the row and ↑/↓ between rows.
* The cells share the row's width, centred, with no check mark (a picked cell shows by its fill); for an emoji or a colour swatch picker.
*/
function ComboboxRow({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Row, {
		"data-slot": "combobox-row",
		className: cn("flex w-full gap-0.5 *:data-[slot=combobox-item]:w-auto *:data-[slot=combobox-item]:min-w-0 *:data-[slot=combobox-item]:flex-1 *:data-[slot=combobox-item]:justify-center *:data-[slot=combobox-item]:px-1.5! *:data-[slot=combobox-item]:aria-selected:not-data-highlighted:bg-muted **:data-[slot=combobox-item-indicator]:hidden", className),
		...props
	});
}
/** A group of options under one `ComboboxLabel`. */
function ComboboxGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Group, {
		"data-slot": "combobox-group",
		className: cn(className),
		...props
	});
}
/** A group's heading (a `Combobox.GroupLabel`): it names the group. */
function ComboboxLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.GroupLabel, {
		"data-slot": "combobox-label",
		className: cn(COMBOBOX_LABEL_CLASS, className),
		...props
	});
}
/** Renders the filtered items of a group (or of the list): give it a function of an item. Renders no element. */
function ComboboxCollection(props) {
	return /* @__PURE__ */ jsx(Combobox$1.Collection, { ...props });
}
/** Its children show only while no item matches (a live region that is always in the document, so the text is announced when it appears). */
function ComboboxEmpty({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Empty, {
		"data-slot": "combobox-empty",
		className: cn(COMBOBOX_MESSAGE_CLASS, className),
		...props
	});
}
/** A message a screen reader announces politely: "Searching…", a count. */
function ComboboxStatus({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Status, {
		"data-slot": "combobox-status",
		className: cn(COMBOBOX_MESSAGE_CLASS, className),
		...props
	});
}
/** A thin rule between options or groups. */
function ComboboxSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Separator, {
		"data-slot": "combobox-separator",
		className: cn("-mx-1 my-1 h-px bg-border", className),
		...props
	});
}
/**
* The box of a `multiple` combobox: the chips and the input inside it, drawn like the input. A press on it focuses the input, and ← at the start of the input
* walks to the chips. Anchor the popup to it with `useComboboxAnchor` and `ComboboxContent`'s `anchor`.
*/
function ComboboxChips({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Chips, {
		"data-slot": "combobox-chips",
		className: cn("flex min-h-[var(--dk-input-h,calc(var(--spacing)*8))] w-full flex-wrap items-center gap-1 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-input-bg,transparent)] shadow-[shadow:var(--dk-input-shadow,0_0_#0000)] bg-clip-padding px-2.5 py-1 text-sm transition-colors focus-within:border-[color:var(--dk-input-focus-border,var(--ring))] focus-within:ring-[length:var(--dk-input-ring-w,3px)] focus-within:ring-[color:var(--dk-input-ring,color-mix(in_oklab,var(--ring)_50%,transparent))] focus-within:inset-shadow-[var(--dk-input-focus-line,0_0_#0000)] has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1 has-aria-readonly:bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))] has-aria-readonly:**:data-[slot=combobox-chip-remove]:hidden dark:bg-[color:var(--dk-input-bg,color-mix(in_oklab,var(--input)_30%,transparent))] dark:has-aria-readonly:bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))] dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40", className),
		...props
	});
}
/** The plain text of a node (strings and numbers, through elements' children), for naming a chip's remove button after the chip. */
function nodeText(node) {
	if (node == null || typeof node === "boolean") return "";
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(nodeText).join("");
	if (React.isValidElement(node)) return nodeText(node.props.children);
	return "";
}
/**
* A chosen value in the chips box, with a remove button (`showRemove`, on by default). Backspace and Delete on it remove it. The remove button is named
* after the chip ("Remove Astro"), so a screen reader tells the buttons apart; `removeLabel` replaces the wording (a string, or a function of the chip's text).
*/
function ComboboxChip({ className, children, showRemove = true, removeLabel, removeProps, ...props }) {
	const text = nodeText(children).trim();
	const label = typeof removeLabel === "function" ? removeLabel(text) : removeLabel ?? (text ? `Remove ${text}` : "Remove");
	return /* @__PURE__ */ jsxs(Combobox$1.Chip, {
		"data-slot": "combobox-chip",
		className: cn("flex h-5.5 w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pe-0", className),
		...props,
		children: [children, showRemove ? /* @__PURE__ */ jsx(Combobox$1.ChipRemove, {
			"aria-label": label,
			render: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-xs"
			}),
			"data-slot": "combobox-chip-remove",
			...removeProps,
			className: cn("-ms-1 opacity-50 hover:opacity-100", removeProps?.className),
			children: /* @__PURE__ */ jsx(XIcon, { className: "pointer-events-none" })
		}) : null]
	});
}
/** The input inside the chips box: it takes the room the chips leave. Give it an `aria-label`, or a `Field.Label`. */
function ComboboxChipsInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(Combobox$1.Input, {
		"data-slot": "combobox-chip-input",
		className: cn("min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground", className),
		...props
	});
}
/** The ref that anchors the popup to the chips box: `<ComboboxChips ref={anchor}>` and `<ComboboxContent anchor={anchor}>`. */
function useComboboxAnchor() {
	return React.useRef(null);
}
/** The matchers of one collator (`contains`, `startsWith`, `endsWith`, `exact`), for a list that filters `items` itself and hands them to the root's `filteredItems`. */
const useComboboxFilter = Combobox$1.useFilter;
/** The items the root listed after filtering (groups when `items` are groups); call it inside the root. */
const useComboboxFilteredItems = Combobox$1.useFilteredItems;
//#endregion
export { Combobox, ComboboxBackdrop, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxClear, ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxItemText, ComboboxLabel, ComboboxList, ComboboxRow, ComboboxSeparator, ComboboxStatus, ComboboxTrigger, ComboboxValue, useComboboxAnchor, useComboboxFilter, useComboboxFilteredItems };
