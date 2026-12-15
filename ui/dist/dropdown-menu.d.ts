import { PositionerPassthrough } from "./utils.js";
import { Menu } from "@kitora/primitives/react";
import * as React from "react";
//#region src/dropdown-menu.d.ts
/** A menu of actions that opens from a trigger button; `Menu.Root` from @kitora/primitives. */
declare function DropdownMenu<Payload = unknown>({ ...props }: Menu.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** Moves the menu's popup to the end of the document (or into `container`). */
declare function DropdownMenuPortal({ ...props }: Menu.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** The button that opens the menu; takes `asChild` as well as `render`. */
declare function DropdownMenuTrigger<Payload = unknown>({ asChild, children, ...props }: Menu.Trigger.Props<Payload> & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the menu. */
declare function DropdownMenuBackdrop({ className, ...props }: Menu.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** An arrow on the menu pointing at its trigger (`arrow` on `DropdownMenuContent` adds it). */
declare function DropdownMenuArrow({ className, ...props }: Menu.Arrow.Props): import("react/jsx-runtime").JSX.Element;
/** The items of a menu opened by several triggers: they animate between them (`morph` on `DropdownMenuContent` adds it). */
declare function DropdownMenuViewport({ className, ...props }: Menu.Viewport.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The menu's popup, portalled and placed against its trigger, with an optional backdrop, arrow and morph between triggers. It is as wide as
 * its items (at least 8rem and the trigger's width) up to 20rem or the room the screen has, so an item's description wraps onto more lines
 * instead of running past the edge, even from a small "…" trigger at the screen's edge. A host that wants another width passes a class.
 */
declare function DropdownMenuContent({ align, alignOffset, side, sideOffset, container, className, backdrop, arrow, morph, children, ...rest }: Menu.Popup.Props & Pick<Menu.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & PositionerPassthrough<Menu.Positioner.Props> & Pick<Menu.Portal.Props, "container"> & {
  /** Draw an overlay behind the menu. @default false */
  backdrop?: boolean;
  /** Draw an arrow pointing at the trigger. @default false */
  arrow?: boolean;
  /** One menu opened by several triggers (`handle` and `payload`): animate the move and the content change between them. @default false */
  morph?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Groups related menu items, named by a `DropdownMenuLabel` inside it. */
declare function DropdownMenuGroup({ ...props }: Menu.Group.Props): import("react/jsx-runtime").JSX.Element;
/** A muted heading that names a menu group. */
declare function DropdownMenuLabel({ className, inset, ...props }: Menu.GroupLabel.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/**
 * How an item learns about a `DropdownMenuItemDescription` inside it: the description reports its id, and the item names it in
 * `aria-describedby`, so a screen reader reads the item's label as its name and the second line as its description. Only while a description
 * is mounted: an item without one renders exactly what it rendered before.
 */
declare const ItemDescriptionContext: React.Context<((id: string | undefined) => void) | null>;
/** The id of the description inside an item (if any), joined with the caller's own `aria-describedby`. */
declare function useItemDescription(own: string | undefined): {
  describedBy: string | undefined;
  register: (id: string | undefined) => void;
};
/** One action in the menu; runs on a press or Enter and closes the menu. A `DropdownMenuItemDescription` inside becomes its description. */
declare function DropdownMenuItem({ className, inset, variant, children, "aria-describedby": ariaDescribedBy, ...props }: Menu.Item.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
  /** The colour: `destructive` draws the row in the destructive colour, for a delete or similar. @default "default" */
  variant?: "default" | "destructive";
}): import("react/jsx-runtime").JSX.Element;
/**
 * A muted second line under an item's label ("Share with link: anyone with the link can view"). Put the label and this in a column inside
 * the item (`<div className="flex flex-col">Label<DropdownMenuItemDescription>…</DropdownMenuItemDescription></div>`) so an icon before
 * them stays beside both lines. The item names it in `aria-describedby`. Inside `DropdownMenuItem`, `DropdownMenuLinkItem`,
 * `DropdownMenuCheckboxItem` and `DropdownMenuRadioItem` (and the menubar's items, which are these).
 */
declare function DropdownMenuItemDescription({ className, id: idProp, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** A link in the menu (an `<a>`): navigates, and leaves the menu open unless `closeOnClick`. Render your router's link with `render`. */
declare function DropdownMenuLinkItem({ className, inset, children, "aria-describedby": ariaDescribedBy, ...props }: Menu.LinkItem.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A submenu inside the menu: a `DropdownMenuSubTrigger` and its `DropdownMenuSubContent`. */
declare function DropdownMenuSub({ ...props }: Menu.SubmenuRoot.Props): import("react/jsx-runtime").JSX.Element;
/** The row that opens a submenu, with a chevron at its end. */
declare function DropdownMenuSubTrigger({ className, inset, children, ...props }: Menu.SubmenuTrigger.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The submenu's popup, placed beside its trigger; takes the same props as `DropdownMenuContent`. */
declare function DropdownMenuSubContent({ align, alignOffset, side, sideOffset, className, ...props }: React.ComponentProps<typeof DropdownMenuContent>): import("react/jsx-runtime").JSX.Element;
/** A menu row that toggles on and off, with a check mark while it is on. */
declare function DropdownMenuCheckboxItem({ className, children, checked, inset, "aria-describedby": ariaDescribedBy, ...props }: Menu.CheckboxItem.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A set of `DropdownMenuRadioItem`s of which one is chosen; holds the chosen value. */
declare function DropdownMenuRadioGroup({ ...props }: Menu.RadioGroup.Props): import("react/jsx-runtime").JSX.Element;
/** One choice in a menu radio group, with a check mark while it is chosen. */
declare function DropdownMenuRadioItem({ className, children, inset, "aria-describedby": ariaDescribedBy, ...props }: Menu.RadioItem.Props & {
  /** Whether to indent the text to line up with rows that start with an icon or a check mark. */
  inset?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A thin rule between menu items or groups. */
declare function DropdownMenuSeparator({ className, ...props }: Menu.Separator.Props): import("react/jsx-runtime").JSX.Element;
/** A row's keyboard shortcut hint, at the row's end. */
declare function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** Connects a `DropdownMenu` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
declare const createDropdownMenuHandle: typeof Menu.createHandle;
/** A handle made by `createDropdownMenuHandle`, passed as `handle` to the menu and its detached triggers. */
type DropdownMenuHandle<Payload = unknown> = Menu.Handle<Payload>;
/** Makes the menu inside it searchable (`value` / `defaultValue` / `onValueChange`, `autoHighlight`, `filter`, `locale`). Renders nothing. */
declare function DropdownMenuFilterProvider(props: Menu.FilterProvider.Props): import("react/jsx-runtime").JSX.Element;
/** The filter's text box, above the items. Give it an `aria-label` (and a `placeholder`) that says what it searches. */
declare function DropdownMenuInput({ className, ...props }: Menu.Input.Props): import("react/jsx-runtime").JSX.Element;
/** Clears the text (shown only while there is text). `label` names it for assistive tech. */
declare function DropdownMenuClear({ className, children, label, ...props }: Menu.Clear.Props & {
  /** The clear button's accessible name and tooltip. @default "Clear search" */
  label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The message while nothing matches, below the items. */
declare function DropdownMenuEmpty({ className, ...props }: Menu.Empty.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { DropdownMenu, DropdownMenuArrow, DropdownMenuBackdrop, DropdownMenuCheckboxItem, DropdownMenuClear, DropdownMenuContent, DropdownMenuEmpty, DropdownMenuFilterProvider, DropdownMenuGroup, type DropdownMenuHandle, DropdownMenuInput, DropdownMenuItem, DropdownMenuItemDescription, ItemDescriptionContext as DropdownMenuItemDescriptionContext, DropdownMenuLabel, DropdownMenuLinkItem, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, DropdownMenuViewport, createDropdownMenuHandle, useItemDescription as useDropdownMenuItemDescription };