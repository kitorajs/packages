import { FilePickerOptions } from "../react/use-file-picker.js";
import "../react/index.js";
import { MouseEvent, ReactElement } from "react";
//#region src/ui/file-trigger.d.ts
/** Props of {@link FileTrigger}. */
export interface FileTriggerProps extends Omit<FilePickerOptions, "keep"> {
  /** The element that opens the picker; it receives `onClick` (its own still runs). Default: a ui `Button` "Choose file". */
  readonly children?: ReactElement<{
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    disabled?: boolean;
  }>;
  /** Classes for the wrapper `<span>` (`display: contents` unless you give it a layout). */
  readonly className?: string;
}
/** A file-picking button: the child opens the OS file dialog, every pick reaches `onSelect` split by the rules. */
export declare function FileTrigger({ children, className, name, ...options }: FileTriggerProps): import("react/jsx-runtime").JSX.Element;
//#endregion