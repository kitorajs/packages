//#region src/views/save-view-dialog.d.ts
interface Props {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called when the dialog asks to open or close, with the new state. */
  onOpenChange: (open: boolean) => void;
  /**
   * Pre-fill the input (used by Rename / Save-as).
   * @default ""
   */
  initialName?: string;
  /**
   * The dialog's heading.
   * @default "Save view"
   */
  title?: string;
  /**
   * Text under the heading.
   * @default "Give this view a name. You can switch back to it from the views menu."
   */
  description?: string;
  /**
   * Label of the save button.
   * @default "Save view"
   */
  confirmLabel?: string;
  /** Called with the entered name on save; the dialog stays busy until it settles and keeps an error inline if it throws. */
  onSave: (name: string) => Promise<void> | void;
}
/**
 * Name-a-view dialog on the overlay kit's modal. The body mounts per open, so
 * the input starts from `initialName` every time; `onSave` runs busy (no
 * close while it is in flight) and a throw stays in the dialog as an inline error.
 */
export declare function SaveViewDialog({ open, onOpenChange, initialName, title, description, confirmLabel, onSave }: Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};