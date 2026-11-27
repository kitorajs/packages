import { ToastStackInput, ToastStackLayout, ToastStackSlot } from "@kitora/primitives/core";
//#region src/core/stack.d.ts
/** Pixels each older toast peeks out behind the front one while collapsed. */
export declare const STACK_PEEK_PX = 10;
/** Gap between toasts while expanded. */
export declare const STACK_GAP_PX = 8;
/** How much smaller each older toast is drawn while collapsed (5% per step). */
export declare const STACK_SCALE_STEP = 0.05;
/** Older toasts that peek out while collapsed; the rest are hidden but stay mounted. */
export declare const STACK_VISIBLE = 3;
/** What {@link stackLayout} takes: the toasts' measured heights, newest first, and whether the stack is expanded. */
export type StackInput = ToastStackInput;
/** Where one toast of a stack sits: its offset, scale and whether it is shown. */
export type StackSlot = ToastStackSlot;
/** The result of {@link stackLayout}: one slot per toast plus the stack's total height. */
export type StackLayout = ToastStackLayout;
/** The layout of one position's stack: collapsed (peeking) or expanded (a column). */
export declare const stackLayout: (input: StackInput) => StackLayout;
//#endregion