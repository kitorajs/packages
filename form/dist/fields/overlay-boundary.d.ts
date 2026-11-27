import { ReactNode } from "react";
//#region src/fields/overlay-boundary.d.ts
/** Renders `children` under an overlay provider: the app's when there is one, else a local one speaking the form's locale. */
export declare function OverlayBoundary({ children }: {
  /** The content that needs an overlay provider (pickers, sheets). */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion