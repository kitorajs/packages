import { Rejection, UploadRules } from "../core/validate.js";
import { DragVerdict } from "../dom/data-transfer.js";
import { HTMLAttributes, InputHTMLAttributes, RefObject } from "react";
//#region src/react/use-dropzone.d.ts
/** Where paste is listened for: the zone when focused, the whole document, or nowhere. */
export type PasteTarget = "zone" | "document" | false;
/** Options for {@link useDropzone}. */
export interface DropzoneOptions extends UploadRules {
  /** Accepts several files at once; default true. When false, one file wins and `maxFiles` is 1. */
  readonly multiple?: boolean;
  /** Files already held by the host, so `maxFiles` counts the total. */
  readonly held?: number;
  /** Whether the zone ignores drops, pastes and clicks. */
  readonly disabled?: boolean;
  /** Paste images and files from the clipboard; default `"zone"`. */
  readonly paste?: PasteTarget;
  /** Expand dropped folders into their files; default true. */
  readonly folders?: boolean;
  /** Every drop, paste or pick, already split by the rules. */
  readonly onDrop?: (accepted: readonly File[], rejected: readonly Rejection<File>[]) => void;
  /** Controlled refusals; omit to let the hook keep the last batch's. */
  readonly rejections?: readonly Rejection<File>[];
  /** Every change to the refusals (a new batch, or `clearRejections`). */
  readonly onRejectionsChange?: (rejections: readonly Rejection<File>[]) => void;
}
/** What the hook reports while dragging. `reject` = the drag carries a type the zone will refuse. */
export type DragState = "idle" | DragVerdict;
/** The dropzone's state and prop getters. */
export interface DropzoneState {
  /** Whether a drag is over the zone, and whether the zone will take it. */
  readonly drag: DragState;
  /** The last batch's refusals (cleared on the next batch, or with `clearRejections`). */
  readonly rejections: readonly Rejection<File>[];
  /** Empties the refusal list. */
  clearRejections(): void;
  /** Opens the file picker. */
  open(): void;
  /** The hidden file input behind the picker. */
  readonly inputRef: RefObject<HTMLInputElement | null>;
  /** Registers the element files are dropped on (also inside `getRootProps()`); use it alone when the zone is not a button. */
  readonly rootRef: (el: HTMLElement | null) => (() => void) | undefined;
  /** Props to spread on the zone element: drop target, click and keyboard to browse, paste, and its ref. */
  getRootProps(): HTMLAttributes<HTMLElement> & {
    readonly ref: (el: HTMLElement | null) => (() => void) | undefined;
  };
  /** Props for the hidden `<input type="file">` rendered inside the zone. */
  getInputProps(): InputHTMLAttributes<HTMLInputElement>;
}
/** Headless dropzone. Spread `getRootProps()` on the zone and render `<input {...getInputProps()} />` inside it. */
export declare function useDropzone(options: DropzoneOptions): DropzoneState;
//#endregion