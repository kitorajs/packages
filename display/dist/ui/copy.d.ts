import { CopyState, UseCopyOptions } from "../react/copy.js";
import "../react/index.js";
import { ComponentProps, ReactNode } from "react";
import { Button } from "@kitora/ui/button";
import { IconNameDisplay } from "@kitora/ui/icon-name";
//#region src/ui/copy.d.ts
export interface CopyButtonProps extends UseCopyOptions {
  /** The text to copy, or a function that returns it at click time. */
  readonly value: string | (() => string);
  /**
   * Accessible name, and the text shown with `showText`.
   * @default "Copy"
   */
  readonly label?: string;
  /** Class for the button. */
  readonly className?: string;
  /**
   * Show the word next to the icon.
   * @default false
   */
  readonly showText?: boolean;
  /** Replace the icon per state (default a copy glyph, a check when copied). */
  readonly renderIcon?: (state: CopyState) => ReactNode;
  /**
   * Nothing to copy yet (a message still streaming); the button stays in place but inert.
   * @default false
   */
  readonly disabled?: boolean;
  /**
   * How the icon-only button shows its name (unused with `showText`, where the word is on the button):
   * `"tooltip"`, `"title"` or `"label"`. @default the app's `UIDefaultsProvider iconButton.name`, else "tooltip"
   */
  readonly display?: IconNameDisplay;
}
/**
 * The other `<button>` props a host may pass on (a `ref`, `tabIndex`, focus and key handlers, `aria-disabled`), so a part can make
 * the button its own: a toolbar renders it through its `Toolbar.Button` to make it one of its roving stops. An `onClick` runs
 * first; when it calls `preventDefault()` nothing is copied.
 */
export type CopyButtonElementProps = Omit<ComponentProps<typeof Button>, keyof CopyButtonProps | "onCopy" | "children" | "variant" | "size" | "render">;
/** An icon button that copies a value through the clipboard adapter, shows a check (or a failure) briefly and announces the result. */
export declare function CopyButton({ value, label, className, showText, renderIcon, clipboard, onCopy, disabled, display, onClick, ...rest }: CopyButtonProps & CopyButtonElementProps): import("react/jsx-runtime").JSX.Element;
//#endregion