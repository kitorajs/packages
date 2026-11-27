import { NavigationMenu as NavigationMenu$1 } from "@kitora/primitives/react";
//#region src/navigation-menu.d.ts
/**
 * A bar of links and triggers that disclose panels of links (APG Disclosure Navigation, not a `role="menu"`): Tab walks the triggers and links,
 * the arrow keys move along the list (↓ in a horizontal bar, → in a vertical one, opens the panel and moves into it), Escape closes the panel
 * and returns focus to its trigger, and the pointer opens a panel after a short rest and switches between them at once. The panels share one popup
 * that follows the active trigger and morphs its size (`NavigationMenuPositioner`, drawn for you unless `positioner={false}`). A menu inside a
 * panel passes `positioner={false}` and renders a `NavigationMenuViewport` of its own.
 */
declare function NavigationMenu({ className, children, orientation, positioner, ...props }: NavigationMenu$1.Root.Props & {
  /** Draw the shared popup after the children. Set false for a menu nested in a panel, or to compose the popup parts yourself. @default true */
  positioner?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The row (or column, in a vertical menu) of items; `NavigationMenu.List` from @kitora/primitives, laid out for the menu's orientation. */
declare function NavigationMenuList({ className, ...props }: NavigationMenu$1.List.Props): import("react/jsx-runtime").JSX.Element;
/** One entry in the list: a link, or a trigger with its panel. */
declare function NavigationMenuItem({ className, ...props }: NavigationMenu$1.Item.Props): import("react/jsx-runtime").JSX.Element;
/** The look of a top-level entry: put it on a `NavigationMenuLink` that sits in the list beside the triggers, so a link and a trigger match. */
declare const navigationMenuTriggerStyle: (props?: import("class-variance-authority/types").ClassProp | undefined) => string;
/** The button that opens an item's panel, styled like a top-level link and drawn with a chevron (`NavigationMenuIcon`). */
declare function NavigationMenuTrigger({ className, children, ...props }: NavigationMenu$1.Trigger.Props): import("react/jsx-runtime").JSX.Element;
/** The chevron on a trigger (`NavigationMenuTrigger` draws one): it turns over while its panel is open and points toward the popup in a vertical menu. */
declare function NavigationMenuIcon({ className, children, ...props }: NavigationMenu$1.Icon.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The panel of an item. Entering and leaving panels slide and fade toward and from the side the new trigger is on
 * (`data-activation-direction`); a panel that is wider than the others sets its own width.
 */
declare function NavigationMenuContent({ className, ...props }: NavigationMenu$1.Content.Props): import("react/jsx-runtime").JSX.Element;
/** A link in the list or in a panel; `active` marks the current page (`aria-current="page"`). */
declare function NavigationMenuLink({ className, ...props }: NavigationMenu$1.Link.Props): import("react/jsx-runtime").JSX.Element;
/** The popup for the panels, in a portal: it follows the active trigger and morphs between their sizes. Pass `backdrop` to dim the page and `arrow` for a pointer. */
declare function NavigationMenuPositioner({ className, side, sideOffset, align, alignOffset, backdrop, arrow, children, ...props }: NavigationMenu$1.Positioner.Props & {
  /** Draw an overlay behind the popup. @default false */
  backdrop?: boolean;
  /** Draw an arrow pointing at the trigger. @default false */
  arrow?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Moves the popup parts into a portal; use it when you compose the popup yourself (`positioner={false}`). */
declare function NavigationMenuPortal(props: NavigationMenu$1.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** The panel box: popover fill, corner, shadow and a scale-and-fade on open and close; it takes the active panel's size. Goes in the positioner around `NavigationMenuViewport`. */
declare function NavigationMenuPopup({ className, ...props }: NavigationMenu$1.Popup.Props): import("react/jsx-runtime").JSX.Element;
/** The clipping box the panels render into: put it in `NavigationMenuPopup`, or (a nested menu) under the list. */
declare function NavigationMenuViewport({ className, ...props }: NavigationMenu$1.Viewport.Props): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the popup. */
declare function NavigationMenuBackdrop({ className, ...props }: NavigationMenu$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** An arrow on the popup pointing at the active trigger. */
declare function NavigationMenuArrow({ className, ...props }: NavigationMenu$1.Arrow.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { NavigationMenu, NavigationMenuArrow, NavigationMenuBackdrop, NavigationMenuContent, NavigationMenuIcon, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuPopup, NavigationMenuPortal, NavigationMenuPositioner, NavigationMenuTrigger, NavigationMenuViewport, navigationMenuTriggerStyle };