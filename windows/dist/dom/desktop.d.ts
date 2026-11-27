import { DoubleClickAction } from "../core/vocabulary.js";
import { Insets } from "../core/geometry.js";
import { WindowManager } from "../core/manager.js";
import { GestureKind } from "./attrs.js";
import { ActivationConstraint, FrameScheduler, Modifier } from "@kitora/dnd";
//#region src/dom/desktop.d.ts
/** Keyboard modifiers a gesture option can name. */
export declare const MODIFIER_KEYS: readonly ["alt", "ctrl", "meta", "shift"];
/** A keyboard modifier, one of `MODIFIER_KEYS`. */
export type ModifierKey = (typeof MODIFIER_KEYS)[number];
/** The pointer kinds a window gesture can come from. */
export type GesturePointerKind = "mouse" | "touch" | "pen";
/**
 * Click-vs-move thresholds (W5): the dnd kit's mouse and pen distance, so a
 * title-bar click and a list-row click feel the same. Touch uses a distance
 * too (the dnd kit's long-press is for rows that must still scroll): drag
 * regions are `touch-action: none`, so a finger on a title bar never pans.
 */
export declare const WINDOW_ACTIVATION: { readonly [K in GesturePointerKind]: ActivationConstraint; };
/** `attachDesktop` options; every one has a documented default. */
export interface AttachDesktopOptions {
  /**
   * Whether arrow keys, Enter and Escape drive the core's keyboard move and size modes (W88, W89).
   * @default true
   */
  readonly keyboardModes?: boolean;
  /** Reserved space passed to `setBounds` on every measure (W48); default the manager's own. */
  readonly insets?: Insets;
  /**
   * What a double-click on a drag region does (W22); `maximize` toggles.
   * @default "maximize"
   */
  readonly doubleClick?: DoubleClickAction;
  /**
   * Held at press, any press inside a window moves it (W3, the Linux Alt+drag); null = off.
   * @default "alt"
   */
  readonly moveModifier?: ModifierKey | null;
  /**
   * Held during a move, no snap target (W42, as in FancyZones); null = off.
   * @default "shift"
   */
  readonly noSnapModifier?: ModifierKey | null;
  /**
   * Held during a resize, both sides move (W10, macOS Option-resize); null = off.
   * @default "alt"
   */
  readonly fromCenterModifier?: ModifierKey | null;
  /** The dnd kit's modifier pipeline, applied to the move delta before the windows constraints (W11). */
  readonly modifiers?: readonly Modifier[];
  /** Per-pointer-kind activation overrides on top of `WINDOW_ACTIVATION`. */
  readonly activation?: Partial<{ readonly [K in GesturePointerKind]: ActivationConstraint; }>;
  /**
   * Whether the binding adds its eight resize grips per window; false = the host renders its own `data-window-edge` grips.
   * @default true
   */
  readonly grips?: boolean;
  /** Coalesces pointer moves (W114); default `requestAnimationFrame`. Tests step a manual one. */
  readonly schedule?: FrameScheduler;
  /** Clock for double-click timing; default `performance.now`. */
  readonly now?: () => number;
}
/** What `gesture()` reports while a pointer gesture runs. */
export interface ActiveGestureInfo {
  readonly id: string;
  readonly kind: GestureKind;
}
/** The binding `attachDesktop` returns. */
export interface DesktopBinding {
  readonly element: HTMLElement;
  /** Binds a window element to window `id`: positions it from the manager, adds grips; returns the unmount. */
  mount(id: string, element: HTMLElement): () => void;
  /** Re-reads the desktop size into `setBounds` (W46, W47); runs on attach and on every resize the observer sees. */
  measure(): void;
  /** Enters the core's fullscreen state and asks the browser's Fullscreen API for the window element (W21). */
  fullscreen(id: string): boolean;
  /** The gesture in progress, or null. */
  gesture(): ActiveGestureInfo | null;
  /** Removes every listener, grip, ghost and observer; mounted elements keep their last styles. */
  destroy(): void;
}
/**
 * Binds `manager` to `desktop` (W136). The desktop element is the positioning
 * context: give it `position: relative` (or any non-static position) and a
 * size; windows are absolutely positioned inside it in its unscaled pixels.
 */
export declare function attachDesktop<TData>(manager: WindowManager<TData>, desktop: HTMLElement, options?: AttachDesktopOptions): DesktopBinding;
//#endregion