//#region src/core/toast-stack.d.ts
/** Pixels each older toast peeks out behind the front one while collapsed. */
export declare const TOAST_STACK_PEEK_PX = 10;
/** Gap between toasts while expanded. */
export declare const TOAST_STACK_GAP_PX = 8;
/** How much smaller each older toast is drawn while collapsed (5% per step). */
export declare const TOAST_STACK_SCALE_STEP = 0.05;
/** Older toasts that peek out while collapsed; the rest are hidden but stay mounted. */
export declare const TOAST_STACK_VISIBLE = 3;
/** What `toastStackLayout` needs: the measured heights, whether the stack is expanded, and optional spacing. */
export interface ToastStackInput {
  /** Measured heights, newest first. A toast not measured yet reads 0. */
  readonly heights: readonly number[];
  /** Whether the stack is expanded (hover, focus or `expand`): toasts lay out in a column. */
  readonly expanded: boolean;
  /** Gap between toasts while expanded, px. Defaults to `TOAST_STACK_GAP_PX`. */
  readonly gap?: number;
  /** How far each older toast peeks out while collapsed, px. Defaults to `TOAST_STACK_PEEK_PX`. */
  readonly peek?: number;
  /** How many older toasts peek out while collapsed. Defaults to `TOAST_STACK_VISIBLE`. */
  readonly visible?: number;
}
/** Where one toast in the stack sits and how it is drawn. */
export interface ToastStackSlot {
  /** Distance from the stack's edge (bottom for bottom positions, top for top), px. */
  readonly offset: number;
  /** The scale the toast is drawn at (1 in front or expanded). */
  readonly scale: number;
  /** The toast's opacity, 0 to 1. */
  readonly opacity: number;
  /** Height the toast is drawn at: its own when expanded or in front, the front toast's while peeking. */
  readonly height: number | undefined;
  /** Paint order: the front toast paints on top. */
  readonly zIndex: number;
  /** Out of the visible window: not focusable and not hit-testable. */
  readonly hidden: boolean;
}
/** The result of `toastStackLayout`: one slot per toast and the stack's height. */
export interface ToastStackLayout {
  /** One slot per toast, newest first. */
  readonly slots: readonly ToastStackSlot[];
  /** Height of the whole stack, so the region can size its hover area. */
  readonly height: number;
}
/** Lays out one group's stack: one slot per toast, newest first, collapsed or expanded. */
export declare function toastStackLayout({ heights, expanded, gap, peek, visible }: ToastStackInput): ToastStackLayout;
//#endregion