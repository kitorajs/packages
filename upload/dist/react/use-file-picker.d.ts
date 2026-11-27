import { Rejection, UploadRules } from "../core/validate.js";
import { InputHTMLAttributes, RefObject } from "react";
//#region src/react/use-file-picker.d.ts
/** Options for {@link useFilePicker}. */
export interface FilePickerOptions extends UploadRules {
  /** Pick several files at once; default true. When false, one file wins and `maxFiles` is 1. */
  readonly multiple?: boolean;
  /** Files already held by the host, so `maxFiles` counts the total. */
  readonly held?: number;
  /** Whether the picker stays closed when asked to open. */
  readonly disabled?: boolean;
  /** Pick a folder: every file under it (`webkitdirectory`). */
  readonly directory?: boolean;
  /** Open the camera on a phone: `"user"` (front) or `"environment"` (back). */
  readonly capture?: "user" | "environment";
  /** Keep the accepted files in the input (to post them with a `<form>`) instead of resetting it after each pick. */
  readonly keep?: boolean;
  /** The form field name the kept files post under (with `keep`). */
  readonly name?: string;
  /** Every pick, split by the rules. */
  readonly onSelect?: (accepted: readonly File[], rejected: readonly Rejection<File>[]) => void;
}
/** The picker's handle. */
export interface FilePickerState {
  /** Opens the OS file dialog (nothing while disabled). */
  open(): void;
  /** The hidden file input; pass it as the input's `ref`. */
  readonly inputRef: RefObject<HTMLInputElement | null>;
  /** Props for the hidden `<input type="file">`; render it with `ref={inputRef}`. */
  getInputProps(): InputHTMLAttributes<HTMLInputElement> & Record<"webkitdirectory", string | undefined>;
}
/** The rules a pick or a drop is checked against (`multiple: false` caps `maxFiles` at one). */
export declare function pickRules(options: UploadRules & {
  readonly multiple?: boolean;
}): UploadRules;
/** Headless file picker. Render `<input {...getInputProps()} ref={inputRef} />` and call `open()` from a button. */
export declare function useFilePicker(options: FilePickerOptions): FilePickerState;
//#endregion