import { ToastStore } from "../../core/toast.js";
import * as React from "react";
//#region src/react/toast/use-toast-viewport.d.ts
/** The slice of a toast store the viewer hooks drive. */
export type ToastViewerStore = Pick<ToastStore<any>, "setHovering" | "setFocused" | "setWindowFocused" | "resume" | "getState">;
/** What `useToastViewportInteractions` takes: the store, the viewport element, and whether toasts are shown or leaving. */
export interface UseToastViewportInteractionsOptions {
  readonly store: ToastViewerStore;
  /** The viewport element (state, so the window and touch listeners attach once it exists); null before it mounts or when the host has no ref for it (those two listeners are then skipped). */
  readonly element: HTMLElement | null;
  /** Names this viewport in the store when it has several. */
  readonly scope?: string;
  /** No toast is shown: the window and touch listeners are not needed. */
  readonly isEmpty: boolean;
  /** A toast is animating out: a pointer leave is held back until it is gone. */
  readonly hasEndingToasts: boolean;
  /** Called when the viewport's own hovered-or-focused state changes. */
  readonly onExpandedChange?: ((expanded: boolean) => void) | undefined;
}
/** What `useToastViewportInteractions` returns: whether the stack is expanded or focused, and the props to spread on the viewport. */
export interface ToastViewportInteractions {
  /** Hovered or focused: lay the stack out in full. */
  readonly expanded: boolean;
  /** Whether keyboard focus is inside. */
  readonly focused: boolean;
  /** Focus arriving from a guard or a programmatic move is not a viewer focus: skip the next focus event. */
  readonly ignoreNextFocus: () => void;
  readonly props: {
    readonly onMouseEnter: () => void;
    readonly onMouseMove: () => void;
    readonly onMouseLeave: () => void;
    readonly onFocus: () => void;
    readonly onBlur: (event: React.FocusEvent) => void;
    readonly onClick: () => void;
    readonly onPointerDown: (event: React.PointerEvent) => void;
    readonly onPointerUp: (event: React.PointerEvent) => void;
    readonly onPointerCancel: (event: React.PointerEvent) => void;
  };
}
/** A toast viewport's pointer, focus and window rules: hovering or focusing it expands the stack and pauses the timers. Spread `props` on the viewport. */
export declare function useToastViewportInteractions({ store, element, scope, isEmpty, hasEndingToasts, onExpandedChange }: UseToastViewportInteractionsOptions): ToastViewportInteractions;
//#endregion