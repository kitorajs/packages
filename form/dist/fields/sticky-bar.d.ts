import { ReactNode } from "react";
//#region src/fields/sticky-bar.d.ts
/** When the bar sticks: below `md` only (default), or at every width. */
export declare const STICKY_BAR_MODES: readonly ["mobile", "always"];
/** When the action bar sticks (see {@link STICKY_BAR_MODES}). */
export type StickyBarMode = (typeof STICKY_BAR_MODES)[number];
export interface FormStickyBarProps {
  /** The actions in the bar (`Form.Submit`, a cancel link, a status line). */
  children: ReactNode;
  /**
   * When the bar sticks to the bottom: below `md` only (`mobile`) or at every width (`always`).
   * @default "mobile"
   */
  sticky?: StickyBarMode;
  /** Classes merged onto the bar. */
  className?: string;
}
/** The form's action row (`Form.Submit`, a cancel link, a status line) pinned to the bottom on phones. */
export declare function FormStickyBar({ children, sticky, className }: FormStickyBarProps): import("react/jsx-runtime").JSX.Element;
//#endregion