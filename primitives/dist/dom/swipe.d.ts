import { SwipeDirection } from "../core/swipe.js";
//#region src/dom/swipe.d.ts
/** The marker that makes a pointer-down inside never start a swipe (a resize grip, a range input's wrapper). Base UI's name, kept. */
export declare const SWIPE_IGNORE_ATTRIBUTE = "data-base-ui-swipe-ignore";
/** Marks the drawer's scrolling content: a MOUSE press that starts in it never swipes (it selects text, drags a scrollbar). Touch handles scroll containers on its own. */
export declare const DRAWER_CONTENT_ATTRIBUTE = "data-drawer-content";
/** One pointer or touch event as the swipe gesture reads it. */
export interface SwipeInput {
  readonly nativeEvent: Event;
  /** A touch event, or a pointer event of type touch. */
  readonly touchLike: boolean;
  /** A touch event (not a pointer event). */
  readonly fromTouchEvent: boolean;
  readonly x: number;
  readonly y: number;
  /** Pointer events only. */
  readonly buttons: number;
  readonly button: number;
  readonly pointerId: number;
  readonly timeStamp: number;
  readonly target: EventTarget | null;
  /** The element the listener sits on (the viewport). */
  readonly currentTarget: HTMLElement;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}
/** A 2D offset in px. */
export interface SwipeOffset {
  readonly x: number;
  readonly y: number;
}
/** What the gesture shows the world: enough to write the drawer's CSS variables and `data-swiping`. */
export interface SwipeSnapshot {
  readonly swiping: boolean;
  /** The direction the drag committed to (kept after a dismissing release), or undefined. */
  readonly direction: SwipeDirection | undefined;
  /** A release decided to dismiss: the popup holds its last offset while it exits. */
  readonly dismissed: boolean;
  /** Where the drag has taken the popup (its starting transform plus the damped movement). */
  readonly offset: SwipeOffset;
  /** The popup's transform when the gesture began (a snap point's translation, an enter animation's mid-point). */
  readonly initial: SwipeOffset & {
    readonly scale: number;
  };
}
/** What `onProgress` receives while the drag moves: the movement so far and the direction it committed to. */
export interface SwipeProgressDetails {
  readonly deltaX: number;
  readonly deltaY: number;
  readonly direction: SwipeDirection | undefined;
}
/** What `onRelease` receives when the pointer is let go: the event, the direction, the travel and the speeds. */
export interface SwipeReleaseInfo {
  readonly event: Event;
  readonly direction: SwipeDirection | undefined;
  readonly deltaX: number;
  readonly deltaY: number;
  /** Average speed over the whole gesture (px per ms). */
  readonly velocityX: number;
  readonly velocityY: number;
  /** Speed at the moment of release. */
  readonly releaseVelocityX: number;
  readonly releaseVelocityY: number;
}
/** Options for `createSwipeGesture`: the popup, the directions, the thresholds and the callbacks. */
export interface SwipeGestureOptions {
  /** The popup: its size and transform are measured, the pointer is captured on it. */
  readonly element: () => HTMLElement | null;
  /** Read at every event: a disabled gesture ignores input. */
  readonly enabled: () => boolean;
  /** The directions that dismiss. Read at every event. */
  readonly directions: () => readonly SwipeDirection[];
  /** A press that starts where this returns false never swipes. */
  readonly canStart?: (position: {
    readonly x: number;
    readonly y: number;
  }, details: {
    readonly nativeEvent: Event;
    readonly direction: SwipeDirection | undefined;
  }) => boolean;
  /** A press that starts under a scrollable ancestor of the popup does not swipe unless the scroller hands over at its edge. Default false. */
  readonly ignoreScrollableAncestors?: boolean;
  /** Touch presses on buttons, links and inputs swipe too when false. Default true (they do not). */
  readonly ignoreInteractiveWhenTouch?: boolean;
  /** The distance past which a release without a decision of its own dismisses. Default 40 px. */
  readonly swipeThreshold?: (element: HTMLElement, direction: SwipeDirection) => number;
  readonly onSwipeStart?: (event: Event) => void;
  readonly onSwipingChange?: (swiping: boolean) => void;
  readonly onProgress?: (progress: number, details?: SwipeProgressDetails) => void;
  /** Decide a release: `true` dismiss, `false` stay, `undefined` leave it to the default (distance past `swipeThreshold`). */
  readonly onRelease?: (info: SwipeReleaseInfo) => boolean | undefined;
  readonly onDismiss?: (event: Event, details: {
    readonly direction: SwipeDirection;
  }) => void;
  readonly onCancel?: (event: Event) => void;
  /** The snapshot changed (offset, swiping, direction, dismissed). */
  readonly onChange?: (snapshot: SwipeSnapshot) => void;
}
/** A swipe gesture: the event handlers `bindSwipe` calls, and the current snapshot. */
export interface SwipeGesture {
  start(input: SwipeInput): void;
  move(input: SwipeInput): void;
  end(input: SwipeInput): void;
  /** Back to rest (the drawer opened, or a dismissal was refused). */
  reset(): void;
  snapshot(): SwipeSnapshot;
}
/** The element's current translate and scale, read from its computed transform. */
export declare function elementTransform(element: HTMLElement): {
  x: number;
  y: number;
  scale: number;
};
/** The nearest scrollable element from `target` up to `root` on `axis`, or `root` itself when it scrolls, else null. */
export declare function findScrollableTouchTarget(target: Element | null, root: Element, axis: "vertical" | "horizontal"): HTMLElement | null;
/** The topmost element at a viewport point, or null (an engine with no layout has none). */
export declare function elementAtPoint(doc: Document, x: number, y: number): Element | null;
/** Creates one gesture. See the file header. */
export declare function createSwipeGesture(options: SwipeGestureOptions): SwipeGesture;
/** A swipe gesture bound to a viewport by `bindSwipe`. */
export interface SwipeBinding {
  /** Removes every listener. */
  destroy(): void;
}
/** Options for `bindSwipe`: the viewport to listen on and the gesture to drive. */
export interface BindSwipeOptions {
  readonly viewport: HTMLElement;
  readonly gesture: SwipeGesture;
  /** The scroll root for touch: the viewport, else the popup. */
  readonly root: () => HTMLElement | null;
  readonly enabled: () => boolean;
  /** The swipe direction (the dismiss direction): decides which axis a touch scroll hands over on. */
  readonly swipeDirection: () => SwipeDirection;
}
/** True when a text field in the popup has a selected range, or a page selection touches the root: a touch then adjusts the selection and must not swipe. */
export declare function ignoreSwipeForTextSelection(doc: Document, root: Element): boolean;
/** True when `target` is inside an element marked `data-base-ui-swipe-ignore`. */
export declare function isSwipeIgnoredTarget(target: Element | null): boolean;
/**
 * Wires `gesture` to `viewport`. Mouse and pen: pointer events (a press that starts in marked content or on
 * a swipe-ignored element never swipes). Touch: touch events, with Base UI's scroll arbitration: a touch that
 * starts on a scroll container swipes only when the container sits at the edge the swipe starts from and the
 * finger moves toward dismissal; a mostly-across touch keeps its native cross-axis scroll; range inputs and
 * pinch gestures are left alone; and a non-passive `touchmove` on the document stops the page behind from
 * scrolling.
 */
export declare function bindSwipe(options: BindSwipeOptions): SwipeBinding;
/** Registers the swipe CSS variables as non-inheriting (`CSS.registerProperty`), once per page; a no-op where the API is missing. */
export declare function registerSwipeCssProperties(): void;
//#endregion