//#region src/ui/shortcuts-editor.d.ts
export interface ShortcutsEditorProps {
  /** Extra classes for the editor. */
  readonly className?: string;
  /**
   * File name for "Export".
   * @default "keybindings.json"
   */
  readonly exportFileName?: string;
}
/** The full shortcuts editor over the provider's engine. */
export declare function ShortcutsEditor({ className, exportFileName }: ShortcutsEditorProps): import("react/jsx-runtime").JSX.Element;
//#endregion