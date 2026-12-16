import * as React from "react";
//#region src/ui/hint.d.ts
/** Kitora's tooltip naming an icon-only grid control on hover and keyboard focus, in place of a browser `title`. */
export declare function DataGridHint({ label, children, side, className, announce }: {
  /** What the tooltip says. */
  label: React.ReactNode;
  /** The control it names (an element that takes a ref and the trigger's props). */
  children: React.ReactElement;
  /** The tooltip's side. @default "top" */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
  /** Classes on the tooltip (`md:hidden` hides it where the control shows its label as text). */
  className?: string;
  /** Keep the tooltip in the accessibility tree (it says more than the control's name). @default false */
  announce?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion