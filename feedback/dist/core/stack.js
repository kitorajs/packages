import { TOAST_STACK_GAP_PX, TOAST_STACK_PEEK_PX, TOAST_STACK_SCALE_STEP, TOAST_STACK_VISIBLE, toastStackLayout } from "@kitora/primitives/core";
//#region src/core/stack.ts
/** Pixels each older toast peeks out behind the front one while collapsed. */
const STACK_PEEK_PX = TOAST_STACK_PEEK_PX;
/** Gap between toasts while expanded. */
const STACK_GAP_PX = TOAST_STACK_GAP_PX;
/** How much smaller each older toast is drawn while collapsed (5% per step). */
const STACK_SCALE_STEP = TOAST_STACK_SCALE_STEP;
/** Older toasts that peek out while collapsed; the rest are hidden but stay mounted. */
const STACK_VISIBLE = TOAST_STACK_VISIBLE;
/** The layout of one position's stack: collapsed (peeking) or expanded (a column). */
const stackLayout = toastStackLayout;
//#endregion
export { STACK_GAP_PX, STACK_PEEK_PX, STACK_SCALE_STEP, STACK_VISIBLE, stackLayout };
