import { Toast as Toast$1, useToastManager } from "@kitora/primitives/react";
import * as React from "react";
//#region src/toast.d.ts
/** Holds the toasts (renders no element): wrap the app, then raise toasts with `useToastManager()`, or pass a `toastManager` made by `createToastManager()`. */
declare const ToastProvider: typeof Toast$1.Provider;
/** Makes a toast manager you can raise toasts with from outside React; hand it to `<ToastProvider toastManager={manager}>`. */
declare const createToastManager: typeof Toast$1.createToastManager;
/** The region the toasts live in: fixed to the bottom right (move it with `className`). F6 moves focus into it. */
declare function ToastViewport({ className, ...props }: Toast$1.Viewport.Props): import("react/jsx-runtime").JSX.Element;
/**
 * One toast. The stack is CSS over the variables the root writes: older toasts peek out behind the newest, smaller and fading (`--toast-index`); hovering or
 * focusing the viewport lays them out in a column (`data-expanded`, `--toast-offset-y`); a toast enters from below, leaves downward or the way it was swiped
 * (`--toast-swipe-movement-x` and `-y`), and one pushed out by the limit fades (`data-limited`).
 */
declare function Toast({ className, ...props }: Toast$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The padded, measured box inside a toast; the toasts behind the newest hide their content until the stack opens. */
declare function ToastContent({ className, ...props }: Toast$1.Content.Props): import("react/jsx-runtime").JSX.Element;
/** The toast's title in medium weight; it shows the toast's `title`. */
declare function ToastTitle({ className, ...props }: Toast$1.Title.Props): import("react/jsx-runtime").JSX.Element;
/** The toast's message in smaller muted text, under the title; it shows the toast's `description`. */
declare function ToastDescription({ className, ...props }: Toast$1.Description.Props): import("react/jsx-runtime").JSX.Element;
/** The toast's action button (its label and handler are the toast's `actionProps`). */
declare function ToastAction({ className, ...props }: Toast$1.Action.Props): import("react/jsx-runtime").JSX.Element;
/** The × button: out of the way until the stack is hovered or the button has focus. */
declare function ToastClose({ className, children, "aria-label": label, ...props }: Toast$1.Close.Props): import("react/jsx-runtime").JSX.Element;
/** An icon component a toast type draws (a lucide icon, or any component taking `className`). */
type ToastTypeIcon = React.ComponentType<{
  className?: string;
}>;
/** How one toast type looks, in both styled stacks. */
interface ToastTypeLook {
  /** The glyph `ToastIcon` (and so `Toasts`) draws; none for `default`. */
  readonly Icon: ToastTypeIcon | undefined;
  /** Its colour on this file's neutral card. */
  readonly tone: string;
  /**
   * The feedback kit's card (`@kitora/feedback`'s `Toaster`): its glyph, its colour and its tinted fill under `richColors`. Kept beside `Icon` / `tone` rather than
   * merged into them because the two stacks drew slightly different glyphs (the kit's error is a circled x) and shades (`-700` against `-600`) when the tables were
   * joined, and neither look was to move.
   */
  readonly card: {
    readonly Icon: ToastTypeIcon | undefined;
    readonly tone: string;
    readonly rich: string;
  };
}
/** The toast types both stacks know, in gallery order. `loading` spins (and stops under reduced motion). */
declare const TOAST_TYPE_NAMES: readonly ["default", "success", "info", "warning", "error", "loading"];
/** A toast `type` the styled stacks draw an icon and colour for: `default`, `success`, `info`, `warning`, `error` or `loading`. */
type ToastTypeName = (typeof TOAST_TYPE_NAMES)[number];
/**
 * The one icon and tone table of the toasts: `Toasts` here and the feedback kit's toaster both read it, so a change of glyph or colour reaches
 * both stacks. Look a type up with {@link toastTypeLook}.
 */
declare const TOAST_TYPE_LOOK: { readonly [T in ToastTypeName]: ToastTypeLook; };
/** The look of a toast `type`, or undefined for a type neither stack knows (the primitives' `type` is free text). */
declare function toastTypeLook(type: string | undefined): ToastTypeLook | undefined;
/** The icon of a toast `type` (`success`, `info`, `warning`, `error`, `loading`); nothing for any other type. */
declare function ToastIcon({ type, className }: {
  /** The toast's type; only the five named above draw an icon. */
  type: string | undefined;
  /** Classes added to the icon. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Every toast the provider holds, drawn the usual way: type icon, title, description, action, close. Pass `swipeDirection` and the like through `rootProps`. */
declare function Toasts({ rootProps }: {
  /** Props for every toast's root (`swipeDirection`, a `className`), except the toast itself. */
  rootProps?: Omit<Toast$1.Root.Props, "toast">;
}): import("react/jsx-runtime").JSX.Element;
/** Moves an anchored toast into the page's body (or `container`). */
declare const ToastPortal: typeof Toast$1.Portal;
/** Places an anchored toast against its `positionerProps.anchor`; it sits above the anchor by default. */
declare function ToastPositioner({ className, side, sideOffset, ...props }: Toast$1.Positioner.Props): import("react/jsx-runtime").JSX.Element;
/** An anchored toast: a small card that points at its anchor. Use inside `ToastPositioner`. */
declare function AnchoredToast({ className, children, ...props }: Toast$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** An arrow on an anchored toast pointing at its anchor; put it in `AnchoredToast`. */
declare function ToastArrow({ className, ...props }: Toast$1.Arrow.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { AnchoredToast, TOAST_TYPE_LOOK, TOAST_TYPE_NAMES, Toast, ToastAction, ToastArrow, ToastClose, ToastContent, ToastDescription, ToastIcon, ToastPortal, ToastPositioner, ToastProvider, ToastTitle, type ToastTypeLook, type ToastTypeName, ToastViewport, Toasts, createToastManager, toastTypeLook, useToastManager };