import { PositionerPassthrough } from "./utils.js";
import { ContextMenu as ContextMenu$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/context-menu.d.ts
/** A menu that opens at the pointer on right-click or long press over its trigger; `ContextMenu.Root` from @kitora/primitives. */
declare function ContextMenu({ ...props }: ContextMenu$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** Moves the context menu's popup to the end of the document (or into `container`). */
declare function ContextMenuPortal({ ...props }: ContextMenu$1.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** The area that opens the context menu on right-click or long press; takes `asChild` as well as `render`. */
declare function ContextMenuTrigger({ className, asChild, children, ...props }: ContextMenu$1.Trigger.Props & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the menu. A right-click on it never shows the browser's own menu. */
declare function ContextMenuBackdrop({ className, ...props }: ContextMenu$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** An arrow on the menu pointing at the point it opened at (`arrow` on `ContextMenuContent` adds it). */
declare function ContextMenuArrow({ className, ...props }: ContextMenu$1.Arrow.Props): import("react/jsx-runtime").JSX.Element;
/** The context menu's popup, portalled and positioned at the point it opened at, with an optional backdrop and arrow. */
declare function ContextMenuContent({ className, align, alignOffset, side, sideOffset, backdrop, arrow, container, children, ...rest }: ContextMenu$1.Popup.Props & Pick<ContextMenu$1.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & PositionerPassthrough<ContextMenu$1.Positioner.Props> & Pick<ContextMenu$1.Portal.Props, "container"> & {
  /** Draw an overlay behind the menu. @default false */
  backdrop?: boolean;
  /** Draw an arrow pointing at the point the menu opened at. @default false */
  arrow?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Groups related context menu items, named by a `ContextMenuLabel` inside it. */
declare function ContextMenuGroup({ ...props }: ContextMenu$1.Group.Props): import("react/jsx-runtime").JSX.Element;
/** A muted heading that names a context menu group. */
declare function ContextMenuLabel({ className, inset, ...props }: ContextMenu$1.GroupLabel.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** One action in the context menu; runs on a press or Enter and closes the menu. */
declare function ContextMenuItem({ className, inset, variant, ...props }: ContextMenu$1.Item.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
  /** The colour: `destructive` draws the row in the destructive colour, for a delete or similar. @default "default" */
  variant?: "default" | "destructive";
}): import("react/jsx-runtime").JSX.Element;
/** A link in the menu (an `<a>`): navigates, and leaves the menu open unless `closeOnClick`. Render your router's link with `render`. */
declare function ContextMenuLinkItem({ className, inset, ...props }: ContextMenu$1.LinkItem.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A submenu inside the context menu: a `ContextMenuSubTrigger` and its `ContextMenuSubContent`. */
declare function ContextMenuSub({ ...props }: ContextMenu$1.SubmenuRoot.Props): import("react/jsx-runtime").JSX.Element;
/** The row that opens a submenu, with a chevron at its end. */
declare function ContextMenuSubTrigger({ className, inset, children, ...props }: ContextMenu$1.SubmenuTrigger.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The submenu's popup, placed beside its trigger; takes the same props as `ContextMenuContent`. */
declare function ContextMenuSubContent({ ...props }: React.ComponentProps<typeof ContextMenuContent>): import("react/jsx-runtime").JSX.Element;
/** A context menu row that toggles on and off, with a check mark while it is on. */
declare function ContextMenuCheckboxItem({ className, children, checked, inset, ...props }: ContextMenu$1.CheckboxItem.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A set of `ContextMenuRadioItem`s of which one is chosen; holds the chosen value. */
declare function ContextMenuRadioGroup({ ...props }: ContextMenu$1.RadioGroup.Props): import("react/jsx-runtime").JSX.Element;
/** One choice in a context menu radio group, with a check mark while it is chosen. */
declare function ContextMenuRadioItem({ className, children, inset, ...props }: ContextMenu$1.RadioItem.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A thin rule between context menu items or groups. */
declare function ContextMenuSeparator({ className, ...props }: ContextMenu$1.Separator.Props): import("react/jsx-runtime").JSX.Element;
/** A row's keyboard shortcut hint, at the row's end. */
declare function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** Makes the menu inside it searchable (`value` / `defaultValue` / `onValueChange`, `autoHighlight`, `filter`, `locale`). Renders nothing. */
declare function ContextMenuFilterProvider(props: ContextMenu$1.FilterProvider.Props): import("react/jsx-runtime").JSX.Element;
/** The filter's text box, above the items. Give it an `aria-label` (and a `placeholder`) that says what it searches. */
declare function ContextMenuInput({ className, ...props }: ContextMenu$1.Input.Props): import("react/jsx-runtime").JSX.Element;
/** Clears the text (shown only while there is text). `label` names it for assistive tech. */
declare function ContextMenuClear({ className, children, label, ...props }: ContextMenu$1.Clear.Props & {
  /** The clear button's accessible name and tooltip. @default "Clear search" */
  label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The message while nothing matches, below the items. */
declare function ContextMenuEmpty({ className, ...props }: ContextMenu$1.Empty.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ContextMenu, ContextMenuArrow, ContextMenuBackdrop, ContextMenuCheckboxItem, ContextMenuClear, ContextMenuContent, ContextMenuEmpty, ContextMenuFilterProvider, ContextMenuGroup, ContextMenuInput, ContextMenuItem, ContextMenuLabel, ContextMenuLinkItem, ContextMenuPortal, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger };