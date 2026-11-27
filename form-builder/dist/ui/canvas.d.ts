import { ReactNode } from "react";
//#region src/ui/canvas.d.ts
/** Class names for each part of the canvas. State is on `data-*` attributes (`data-selected`, `data-dragging`, `data-over`, `data-kind`, `data-problems`) for styling with selectors. */
export interface CanvasClassNames {
  readonly root?: string;
  readonly list?: string;
  readonly empty?: string;
  readonly card?: string;
  readonly cardHeader?: string;
  readonly cardBody?: string;
  readonly chip?: string;
  readonly dropZone?: string;
}
export interface BuilderCanvasProps {
  /** Extra classes on the root element. */
  readonly className?: string;
  /**
   * Classes for each part of the canvas.
   * @default {}
   */
  readonly classNames?: CanvasClassNames;
  /** The empty canvas's hint (wins over the `emptyCanvas` slot). */
  readonly emptyHint?: ReactNode;
}
/** The canvas; the form as cards. */
export declare function BuilderCanvas({ className, classNames, emptyHint }: BuilderCanvasProps): import("react/jsx-runtime").JSX.Element;
//#endregion