import { ReactNode } from "react";
//#region src/ui/toolbar.d.ts
/** Class names for the toolbar's parts. */
export interface ToolbarClassNames {
  readonly root?: string;
  readonly title?: string;
  readonly modeSwitch?: string;
  readonly button?: string;
}
/** Edit / Preview, as a two-option radio group. */
export declare function BuilderModeSwitch({ className }: {
  /** Extra classes on the element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The preview's language, as a radio group of the `translations` setting's languages (renders nothing without one). The
 * preview renders through the picked language; the inspector shows each key's entry in it.
 */
export declare function BuilderPreviewLocale({ className }: {
  /** Extra classes on the element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Undo (⌘/Ctrl Z). */
export declare function BuilderUndoButton({ className, children }: {
  /** Extra classes on the button. */
  readonly className?: string;
  /** The button's content, replacing our icon. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Redo (⌘/Ctrl ⇧ Z). */
export declare function BuilderRedoButton({ className, children }: {
  /** Extra classes on the button. */
  readonly className?: string;
  /** The button's content, replacing our icon. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** "3 fields". */
export declare function BuilderFieldCount({ className }: {
  /** Extra classes on the element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The problem count; clicking it clears the selection so the properties panel lists them. Renders nothing with no problems. */
export declare function BuilderProblemsButton({ className }: {
  /** Extra classes on the element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Opens the JSON dialog: the root's (inside `FormBuilder.Root`) or `onClick`'s. Renders nothing when there is neither. */
export declare function BuilderJsonButton({ className, onClick }: {
  /** Extra classes on the button. */
  readonly className?: string;
  /** Called when the button is clicked; when omitted inside `FormBuilder.Root`, it opens the root's JSON dialog. */
  readonly onClick?: () => void;
}): import("react/jsx-runtime").JSX.Element | null;
export interface BuilderToolbarProps {
  /** Shown at the left. */
  readonly title?: ReactNode;
  /** Extra content at the right (a Save button). */
  readonly actions?: ReactNode;
  /** Opens the JSON view; default the root's dialog. */
  readonly onJson?: () => void;
  /** Extra classes on the root element. */
  readonly className?: string;
  /** Classes for each part of the toolbar. */
  readonly classNames?: ToolbarClassNames;
  /** Your own toolbar content, replacing ours (compose the parts above). */
  readonly children?: ReactNode;
}
/** The toolbar: mode, the preview language (with `translations`), history, problem count, JSON. */
export declare function BuilderToolbar({ title, actions, onJson, className, classNames, children }: BuilderToolbarProps): import("react/jsx-runtime").JSX.Element;
//#endregion