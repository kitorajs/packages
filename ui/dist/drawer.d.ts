import { Drawer as Drawer$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/drawer.d.ts
/** A panel that slides in from an edge and is swiped away, with snap points and nested drawers; `Drawer.Root` from @kitora/primitives, a bottom sheet by default and a side drawer with `side`. */
declare function Drawer({ swipeDirection, side, ...props }: Drawer$1.Root.Props & {
  /** A side drawer on the reading direction's `start` or `end` edge; an explicit `swipeDirection` wins over it. */
  side?: "start" | "end";
}): import("react/jsx-runtime").JSX.Element;
/** Shares which drawers are open with `DrawerIndent` and `DrawerIndentBackground`. Renders no element. */
declare function DrawerProvider({ ...props }: Drawer$1.Provider.Props): import("react/jsx-runtime").JSX.Element;
/** Wrap the page in this: it scales back and rounds while a drawer is open, in step with a swipe. */
declare function DrawerIndent({ className, ...props }: Drawer$1.Indent.Props): import("react/jsx-runtime").JSX.Element;
/** A layer placed before `DrawerIndent` inside the same `relative` wrapper: the colour that shows around the scaled page. */
declare function DrawerIndentBackground({ className, ...props }: Drawer$1.IndentBackground.Props): import("react/jsx-runtime").JSX.Element;
/** An invisible strip along the edge a drawer comes from: swiping it opens the drawer. Put it inside `Drawer`, before `DrawerContent`. */
declare function DrawerSwipeArea({ className, ...props }: Drawer$1.SwipeArea.Props): import("react/jsx-runtime").JSX.Element;
/** The control that opens the drawer. */
declare function DrawerTrigger({ asChild, children, ...props }: Drawer$1.Trigger.Props & {
  /** Render the child element as the trigger instead of a button (the other triggers take it too). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Moves the drawer's backdrop and panel to the end of the document (or into `container`). */
declare function DrawerPortal({ ...props }: Drawer$1.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** A control that closes the drawer. */
declare function DrawerClose({ asChild, children, ...props }: Drawer$1.Close.Props & {
  /** Render the child element as the close control instead of a button. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The dimmed backdrop behind the drawer, fading in and out. */
declare function DrawerOverlay({ className, ...props }: Drawer$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The grab bar of a bottom drawer (a drawer swiped down to close; on other sides it is hidden, and a theme hides it with `--dk-drawer-handle`).
 * `DrawerContent` draws one first unless `handle={false}`; render this yourself to place or restyle it.
 */
declare function DrawerHandle({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The drawer's panel, portalled over a backdrop, placed and animated by its swipe direction, with a grab bar on a bottom drawer. */
declare function DrawerContent({ className, children, handle, container, ...props }: Drawer$1.Popup.Props & Pick<Drawer$1.Portal.Props, "container"> & {
  /** Draw the grab bar at the top of a bottom drawer. @default true */
  handle?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The top of the drawer's panel: the title and description, centred on a top or bottom drawer. */
declare function DrawerHeader({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The bottom of the drawer's panel, pushed to the end, holding its actions. */
declare function DrawerFooter({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The drawer's heading; names the drawer for assistive tech. */
declare function DrawerTitle({ className, ...props }: Drawer$1.Title.Props): import("react/jsx-runtime").JSX.Element;
/** The drawer's supporting text; describes the drawer for assistive tech. */
declare function DrawerDescription({ className, ...props }: Drawer$1.Description.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHandle, DrawerHeader, DrawerIndent, DrawerIndentBackground, DrawerOverlay, DrawerPortal, DrawerProvider, DrawerSwipeArea, DrawerTitle, DrawerTrigger };