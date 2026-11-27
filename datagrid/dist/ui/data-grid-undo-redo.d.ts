//#region src/ui/data-grid-undo-redo.d.ts
export interface DataGridUndoRedoProps {
  /** Extra classes for the button group. */
  className?: string;
  /** Button names; default "Undo" and "Redo". */
  labels?: {
    undo?: string;
    redo?: string;
  };
}
/** Undo and redo buttons for the grid's edit history; renders nothing when the grid has no history. */
export declare function DataGridUndoRedo({ className, labels }: DataGridUndoRedoProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion