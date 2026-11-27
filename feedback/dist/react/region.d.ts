import { DismissReason, ToastPosition, ToastStore } from "../core/toast.js";
import { StackLayout, StackSlot } from "../core/stack.js";
import { ToastSwipeOption } from "../core/swipe.js";
import "../core/index.js";
import { ReactToast, ToasterApi } from "./toaster.js";
import { CSSProperties, KeyboardEvent, ReactNode, RefObject } from "react";
import { ToastViewportInteractions, useToastSwipe } from "@kitora/primitives/react";
//#region src/react/region.d.ts
/** Whether a toast position sits on the bottom edge of the screen. */
export declare const isBottomPosition: (p: ToastPosition) => boolean;
/** Whether the primary pointer is coarse (a touch screen), following changes (a tablet docked to a keyboard); false where `matchMedia` is missing (a server, jsdom). */
export declare function useCoarsePointer(): boolean;
/** Prefix of the focus-toasts command each toaster registers with the keyboard kit. */
export declare const FOCUS_TOASTS_COMMAND = "feedback.focusToasts";
/**
 * Wires a toaster to the page: pauses every timer while the tab is hidden and
 * binds the focus hotkey (`null` turns it off) through @kitora/keyboard, so
 * the key joins the host's keymap (editor, cheatsheet, conflicts) when a
 * `KeyboardProvider` is mounted and gets a private engine when not. Each
 * toaster registers its own command, active only while one of its regions
 * shows a toast, so several toasters on one page never fight over the key.
 * Returns a ref callback factory that registers each position's list element.
 */
export declare function useToasterBindings(toaster: ToasterApi, hotkey?: string | null): (position: ToastPosition) => (el: HTMLElement | null) => void;
/** Positions that currently show at least one toast, in {@link TOAST_POSITIONS} order. */
export declare function useToastPositions(toaster?: ToasterApi): readonly ToastPosition[];
/** Which position's stack {@link useToastRegion} runs, on which toaster, and how it expands. */
export interface UseToastRegionOptions {
  /** The screen position whose stack this region draws. */
  readonly position: ToastPosition;
  /** The toaster to read; defaults to the nearest `ToastProvider`'s, else the app-wide one. */
  readonly toaster?: ToasterApi;
  /** Always lay the stack out expanded. */
  readonly expand?: boolean;
  /** Controlled expanded state (hover / focus no longer decide it, but still pause). */
  readonly expanded?: boolean;
  readonly defaultExpanded?: boolean;
  readonly onExpandedChange?: (expanded: boolean) => void;
}
/** What {@link useToastRegion} returns for one position's stack. */
export interface ToastRegionState {
  /** The screen position this region draws. */
  readonly position: ToastPosition;
  /** Whether the position is on the bottom edge, so toasts stack upward. */
  readonly bottom: boolean;
  /** The toaster's store. */
  readonly store: ToastStore<ReactNode>;
  /** Toasts drawn at this position, newest first, including ones animating out. */
  readonly shown: readonly ReactToast[];
  /** Keyboard focus is inside the region (the viewport hook's `focused`). */
  readonly focused: boolean;
  /** The `high` priority toasts to announce through a visually hidden `role="alert"` copy: the active ones, while the region has no focus (empty once it has). */
  readonly urgent: readonly ReactToast[];
  /** How many wait for a slot. */
  readonly queued: number;
  /** Whether the stack is laid out as a column (hover, focus, `expand` or the controlled state) rather than collapsed. */
  readonly expanded: boolean;
  /** Whether the toast timers are paused. */
  readonly paused: boolean;
  /** Where each shown toast sits in the stack. */
  readonly layout: StackLayout;
  /** The stack slot of the toast with `id`, or undefined when it has none (queued or leaving). */
  readonly slotOf: (id: string) => StackSlot | undefined;
  /** Report a toast's natural height; `useToastItem` calls it. */
  readonly reportHeight: (id: string, height: number) => void;
  /** Registers the list element (state) so the window and touch listeners of the shared viewport hook attach; give it as the list's `ref` (with your own). */
  readonly setElement: (element: HTMLElement | null) => void;
  /** Spread on the list element: sizing, live-region semantics, hover and focus handling (the primitives' viewport hook), `data-expanded`. */
  readonly listProps: ToastViewportInteractions["props"] & {
    readonly tabIndex: -1;
    readonly "aria-live": "polite";
    readonly "aria-relevant": "additions text";
    readonly "data-expanded": "" | undefined;
    readonly "data-position": ToastPosition;
    readonly style: CSSProperties;
  };
}
/** One position's stack: which toasts show, where each sits, and the expand / pause behaviour. */
export declare function useToastRegion({ position, toaster, expand, expanded: expandedProp, defaultExpanded, onExpandedChange }: UseToastRegionOptions): ToastRegionState;
/** The toast {@link useToastItem} drives, the region it sits in and the directions a swipe dismisses it in. */
export interface UseToastItemOptions {
  /** The toast this item draws. */
  readonly toast: ReactToast;
  /** The region the toast sits in (from {@link useToastRegion}), for its slot, edge and height reporting. */
  readonly region: Pick<ToastRegionState, "store" | "bottom" | "slotOf" | "reportHeight"> & Partial<Pick<ToastRegionState, "focused" | "position">>;
  /**
   * Directions a swipe dismisses in: a list, or `"auto"` (the lateral pair plus the stack's edge, down for a bottom stack and up for a top one, under a coarse pointer).
   * Default: left and right.
   */
  readonly swipeDirections?: ToastSwipeOption;
}
/** What {@link useToastItem} returns for one toast. */
export interface ToastItemState {
  /** Attach to the toast's `<li>` so its height is measured. */
  readonly ref: RefObject<HTMLLIElement | null>;
  /** Where the toast sits in the stack; undefined once it has no slot (it then leaves from its last one). */
  readonly slot: StackSlot | undefined;
  /** Whether the toast is animating out. */
  readonly leaving: boolean;
  /** Whether the toast is past the visible part of a collapsed stack: still mounted, but not shown or focusable. */
  readonly hidden: boolean;
  /** True while a pointer drags the toast. */
  readonly swiping: boolean;
  /**
   * A `high` priority toast while its region has no focus: the region announces it, so the toast is `aria-hidden` and not a tab stop; parts with buttons inside give
   * them `tabIndex={-1}` then, so nothing focusable sits under `aria-hidden`.
   */
  readonly muted: boolean;
  /** Dismisses the toast, with why it closed. */
  readonly close: (reason?: Extract<DismissReason, "user" | "action" | "swipe">) => void;
  /** Spread on the toast's `<li>`: state attributes, role, focusability, pointer and key handlers, the layout style. */
  readonly itemProps: {
    readonly "data-toast": "";
    readonly "data-type": ReactToast["type"];
    readonly "data-state": ReactToast["state"];
    readonly "data-hidden": "" | undefined;
    readonly "data-swiping": "" | undefined;
    readonly "data-priority": ReactToast["priority"];
    readonly "aria-hidden": true | undefined;
    readonly "aria-atomic": true;
    readonly tabIndex: 0 | -1;
    readonly style: CSSProperties;
    readonly onPointerDown: ReturnType<typeof useToastSwipe>["handlers"]["onPointerDown"];
    readonly onPointerMove: ReturnType<typeof useToastSwipe>["handlers"]["onPointerMove"];
    readonly onPointerUp: ReturnType<typeof useToastSwipe>["handlers"]["onPointerUp"];
    readonly onPointerCancel: ReturnType<typeof useToastSwipe>["handlers"]["onPointerCancel"];
    readonly onKeyDown: (e: KeyboardEvent<HTMLLIElement>) => void;
  };
}
/** One toast: measures it for the stack, slides it in and out, swipes it away and closes it on Escape. */
export declare function useToastItem({ toast: t, region, swipeDirections }: UseToastItemOptions): ToastItemState;
//#endregion