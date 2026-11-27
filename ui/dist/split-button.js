"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu.js";
import { ButtonGroup, ButtonGroupSeparator } from "./button-group.js";
import * as React from "react";
import { ChevronDown } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/split-button.tsx
const SplitButtonContext = /* @__PURE__ */ React.createContext({});
/** The trigger's accessible name when none is given (it shows only a chevron). */
const DEFAULT_MENU_LABEL = "More options";
/** The chevron half is narrower than a text button: the padding per size the split button always had. */
function triggerPaddingClass(size) {
	return cn("px-1.5", size === "xs" && "px-1", size === "lg" && "px-2", size === "xl" && "px-2.5");
}
/** `menu` selects the preset. A narrowing guard: `menu` is a ReactNode, so `undefined` alone cannot discriminate the union. */
function isPreset(props) {
	return props.menu !== void 0;
}
/**
* Main action + dropdown chevron in one joined unit.
* Common pattern for "Deploy ▼ → Deploy preview / Deploy production".
*
* Two forms:
* - preset: `<SplitButton menu={items} onClick={…}>Deploy</SplitButton>`. `className` styles the group;
*   `open`/`defaultOpen`/`onOpenChange`/`modal` go to the menu; every other prop (ref, `onClick` with its
*   event, `type`, `aria-*`, `data-*`, `loading`, `render`…) goes to the main action.
* - parts: `<SplitButton><SplitButtonAction/><SplitButtonTrigger/><SplitButtonMenu/></SplitButton>`, in
*   any order, with a `ButtonGroupSeparator` or a `ButtonGroupText` where wanted.
*/
function SplitButton(props) {
	if (isPreset(props)) return /* @__PURE__ */ jsx(SplitButtonPreset, { ...props });
	const { variant, size, disabled, open, defaultOpen, onOpenChange, modal, menu: _menu, ...groupProps } = props;
	return /* @__PURE__ */ jsx(SplitButtonContext.Provider, {
		value: {
			variant,
			size,
			disabled
		},
		children: /* @__PURE__ */ jsx(DropdownMenu, {
			open,
			defaultOpen,
			onOpenChange,
			modal,
			children: /* @__PURE__ */ jsx(ButtonGroup, { ...groupProps })
		})
	});
}
function SplitButtonPreset({ variant, size, className, children, menu, align = "end", disabled, menuDisabled, menuLabel, separator = false, open, defaultOpen, onOpenChange, modal, ...actionProps }) {
	return /* @__PURE__ */ jsxs(SplitButton, {
		variant,
		size,
		className,
		open,
		defaultOpen,
		onOpenChange,
		modal,
		children: [
			/* @__PURE__ */ jsx(SplitButtonAction, {
				disabled,
				...actionProps,
				children
			}),
			separator ? /* @__PURE__ */ jsx(ButtonGroupSeparator, {}) : null,
			/* @__PURE__ */ jsx(SplitButtonTrigger, {
				disabled: menuDisabled ?? disabled,
				menuLabel
			}),
			/* @__PURE__ */ jsx(SplitButtonMenu, {
				align,
				children: menu
			})
		]
	});
}
/** The main action: a Button with every Button prop (ref, `onClick` with its event, `render`, `loading`…). */
function SplitButtonAction({ variant, size, disabled, ...props }) {
	const shared = React.useContext(SplitButtonContext);
	return /* @__PURE__ */ jsx(Button, {
		variant: variant ?? shared.variant,
		size: size ?? shared.size,
		disabled: disabled ?? shared.disabled,
		...props
	});
}
/**
* The half that opens the menu: a Button rendered as the menu's trigger, so it gets `aria-haspopup="menu"`,
* `aria-expanded` and the menu's keys from the primitive. Shows a chevron unless given children.
*/
function SplitButtonTrigger({ variant, size, disabled, menuLabel, className, children, "aria-label": ariaLabel, ...props }) {
	const shared = React.useContext(SplitButtonContext);
	const resolvedSize = size ?? shared.size;
	return /* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx(Button, {
			variant: variant ?? shared.variant,
			size: resolvedSize,
			disabled: disabled ?? shared.disabled,
			className: cn(triggerPaddingClass(resolvedSize), className),
			"aria-label": ariaLabel ?? menuLabel ?? DEFAULT_MENU_LABEL,
			...props,
			children: children ?? /* @__PURE__ */ jsx(ChevronDown, {})
		})
	});
}
/** The menu: DropdownMenuContent (portalled, so it takes no place in the group), aligned to the end by default. */
function SplitButtonMenu({ align = "end", ...props }) {
	return /* @__PURE__ */ jsx(DropdownMenuContent, {
		align,
		...props
	});
}
//#endregion
export { SplitButton, SplitButtonAction, SplitButtonMenu, SplitButtonTrigger };
