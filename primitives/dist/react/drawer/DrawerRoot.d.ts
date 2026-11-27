import { SnapPointValue, SwipeDirection } from "../../core/swipe.js";
import { DialogRootChangeEventDetails, DialogRootChangeEventReason, DialogRootProps } from "../dialog/DialogRoot.js";
import "../dialog/internal.js";
import { SnapPointChangeDetails } from "./context.js";
import * as React from "react";
//#region src/react/drawer/DrawerRoot.d.ts
/** Why the drawer asked to open or close (a swipe, a trigger press, an outside press, Escape, code). */
export type DrawerRootChangeEventReason = DialogRootChangeEventReason;
/** What `onOpenChange` hears: the reason, the event, and `cancel()` / `preventUnmountOnClose()`. */
export type DrawerRootChangeEventDetails = DialogRootChangeEventDetails;
/** The drawer root's state; it has none, since the root renders no element. */
export interface DrawerRootState {}
export interface DrawerRootProps<Payload = unknown> extends DialogRootProps<Payload> {
  /** The direction the drawer is dismissed toward: `down` a bottom sheet, `up`, `left`, `right`. @default "down" */
  swipeDirection?: SwipeDirection | undefined;
  /** With snap points, a swipe moves at most to the adjacent point instead of projecting the fling. @default false */
  snapToSequentialPoints?: boolean | undefined;
  /** The heights the drawer settles on (down and up drawers only). */
  snapPoints?: readonly SnapPointValue[] | undefined;
  /** The active snap point (controlled). `null` while closed. */
  snapPoint?: SnapPointValue | null | undefined;
  /** The snap point it opens at (uncontrolled). Default: the first of `snapPoints`. */
  defaultSnapPoint?: SnapPointValue | null | undefined;
  /**
   * Kitora extension: whether this drawer, while open, counts for the nearest `Drawer.Provider` (it indents the page behind). Base UI's
   * drawer always does; a host that draws some drawers as centred dialogs turns it off for them. @default true
   */
  indent?: boolean | undefined;
  /**
   * Kitora extension: whether this drawer takes the platform's close request (the Android back gesture, `window.CloseWatcher`; reason
   * `close-watcher`). Base UI's drawer always does; a host that routes Back itself turns it off, and back then does what it did without a drawer. @default true
   */
  closeWatcher?: boolean | undefined;
  /** Called when a swipe (or the drawer closing) changes the snap point. Call `details.cancel()` to refuse. */
  onSnapPointChange?: ((snapPoint: SnapPointValue | null, details: SnapPointChangeDetails) => void) | undefined;
}
/** Groups all parts of the drawer. Renders no element of its own. */
export declare function DrawerRoot<Payload = unknown>(props: DrawerRootProps<Payload>): React.ReactElement;
export declare namespace DrawerRoot {
  var displayName: string;
}
export declare namespace DrawerRoot {
  type State = DrawerRootState;
  type Props<Payload = unknown> = DrawerRootProps<Payload>;
  type ChangeEventReason = DrawerRootChangeEventReason;
  type ChangeEventDetails = DrawerRootChangeEventDetails;
  type SnapPointChangeEventDetails = SnapPointChangeDetails;
}
//#endregion