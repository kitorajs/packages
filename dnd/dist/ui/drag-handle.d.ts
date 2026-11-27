import { ButtonHTMLAttributes, ReactNode } from "react";
//#region src/ui/drag-handle.d.ts
/** The six-dot grip glyph, drawn inline so the ui layer depends on no icon package. */
export declare function GripIcon({ className }: {
  /** Extra classes for the svg. */
  readonly className?: string;
}): ReactNode;
/** `DragHandle` props: every button attribute, plus the external-handle target and the accessible name. */
export interface DragHandleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> {
  /** External handle (D17): the id of the draggable this handle drags; omit inside the draggable itself (D16). */
  readonly for?: string;
  /**
   * Accessible name. Name the item ("Drag Item 3") when several handles share a page.
   * @default "Drag to reorder"
   */
  readonly label?: string;
  /** Replaces the grip glyph. */
  readonly children?: ReactNode;
}
/** The default accessible name of a handle. */
export declare const DRAG_HANDLE_LABEL = "Drag to reorder";
/** A grip button that starts drags; see the file header. */
export declare function DragHandle({ for: forId, label, className, children, ...rest }: DragHandleProps): ReactNode;
//#endregion