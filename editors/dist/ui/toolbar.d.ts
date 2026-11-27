import { ButtonHTMLAttributes, ReactNode } from "react";
//#region src/ui/toolbar.d.ts
export interface EditorToolbarProps {
  /** Accessible name, e.g. `"Formatting"`. */
  readonly label: string;
  /** Extra classes for the toolbar. */
  readonly className?: string;
  /** The toolbar's buttons, separators and spacers. */
  readonly children: ReactNode;
  /** The id of the editor surface the toolbar formats. */
  readonly controls?: string;
}
/** A horizontal toolbar: Tab lands on one button, ←/→, Home and End move between them. */
export declare function EditorToolbar({ label, className, children, controls }: EditorToolbarProps): import("react/jsx-runtime").JSX.Element;
export interface ToolbarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title" | "type"> {
  /** Accessible name and tooltip. */
  readonly label: string;
  /** Display text of the shortcut (`⌘B`), shown in the tooltip. */
  readonly keyText?: string;
  /** A toggle's state; omit for a plain action. */
  readonly pressed?: boolean;
  /** The button's icon or text. */
  readonly children: ReactNode;
}
/** A 24px icon button for an editor toolbar. Mousedown never steals the editor's focus. */
export declare function ToolbarButton({ label, keyText, pressed, className, children, onMouseDown, ...rest }: ToolbarButtonProps): import("react/jsx-runtime").JSX.Element;
/** A thin vertical rule between toolbar groups. */
export declare function ToolbarSeparator({ className }: {
  /** Extra classes for the rule. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Pushes the following toolbar items to the end: ui's `ToolbarSpacer` (one implementation; it was a span copy here). */
export declare function ToolbarSpacer({ className }: {
  /** Extra classes for the spacer. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion