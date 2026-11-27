import { SnapPointValue, SwipeDirection } from "../../core/swipe.js";
import { ChangeEventDetails } from "../eventDetails.js";
//#region src/react/drawer/context.d.ts
/** Why a snap point changed: a swipe settled on it, the drawer closed back to its default, or the host asked (`none`). */
export type SnapPointChangeReason = "swipe" | "none" | "escape-key" | "outside-press" | "close-press" | "trigger-press" | "focus-out" | "imperative-action" | "close-watcher";
/** What `onSnapPointChange` hears: why the snap point changed, the event, and `cancel()`. */
export type SnapPointChangeDetails = ChangeEventDetails<SnapPointChangeReason>;
/** The drawer's own state on top of the dialog engine: swipe direction, snap points and the nested-swipe progress, read by every drawer part. */
export interface DrawerContextValue {
  /** The direction the drawer slides off toward: where a swipe dismisses it. */
  readonly swipeDirection: SwipeDirection;
  readonly snapToSequentialPoints: boolean;
  readonly snapPoints: readonly SnapPointValue[] | undefined;
  /** The active snap point: `null` while closed, undefined without snap points. */
  readonly activeSnapPoint: SnapPointValue | null | undefined;
  readonly setActiveSnapPoint: (snapPoint: SnapPointValue | null, details?: SnapPointChangeDetails) => void;
  /** Whether this drawer counts for the nearest `Drawer.Provider` (`Drawer.Root` `indent`): when false it writes nothing to the provider's shared swipe state. */
  readonly indent: boolean;
  /** The popup's full height in px, measured by the popup. 0 while it is not mounted. */
  readonly popupHeight: number;
  /** The popup reports its height. While no drawer nests in it, the same height is the frontmost one (what `--drawer-frontmost-height` shows). */
  readonly onPopupHeightChange: (height: number) => void;
  /** The height in px of the frontmost open drawer of this stack (a nested drawer's own while one is open, else this popup's). 0 while closed. */
  readonly frontmostHeight: number;
  /** A drawer nested in this one is open or still leaving. */
  readonly hasNestedDrawer: boolean;
  /** A drawer nested in this one is being swiped. */
  readonly nestedSwiping: boolean;
  /** How far the nested drawers have been swiped away (0 to 1), read by the popup without a render per frame. */
  readonly nestedSwipeProgressStore: NestedSwipeProgressStore;
  readonly onNestedDrawerPresenceChange: (present: boolean) => void;
  readonly onNestedFrontmostHeightChange: (height: number) => void;
  readonly onNestedSwipingChange: (swiping: boolean) => void;
  readonly onNestedSwipeProgressChange: (progress: number) => void;
  /** What a nested drawer calls on its PARENT drawer (undefined for a drawer that is not nested in another). */
  readonly notifyParentFrontmostHeight: ((height: number) => void) | undefined;
  readonly notifyParentSwipingChange: ((swiping: boolean) => void) | undefined;
  readonly notifyParentSwipeProgressChange: ((progress: number) => void) | undefined;
  readonly notifyParentHasNestedDrawer: ((present: boolean) => void) | undefined;
}
/** The swipe progress of the drawers nested in one drawer: a value with subscribers, so a popup writes it on its element instead of rendering. */
export interface NestedSwipeProgressStore {
  getSnapshot(): number;
  set(progress: number): void;
  subscribe(listener: () => void): () => void;
}
/** Inside `Drawer.Root`: the drawer's open state, swipe and snap points; `part` names the caller in the error thrown outside a drawer. */
export declare function useDrawerRootContext(part: string): DrawerContextValue;
//#endregion