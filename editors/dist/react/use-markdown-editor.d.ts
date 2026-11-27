import { MarkdownCommandId } from "../core/commands.js";
import { TextState, textStats } from "../core/text-edits.js";
import { MarkdownView } from "../core/markdown-edits.js";
import "../core/index.js";
import { ImageUploader } from "../dom/files.js";
import "../dom/index.js";
import { ClipboardEvent, KeyboardEvent, RefObject } from "react";
import { Keyboard } from "@kitora/keyboard";
//#region src/react/use-markdown-editor.d.ts
/** Options for `useMarkdownEditor`: the text and view (each controlled or not) and image paste. */
export interface UseMarkdownEditorOptions {
  /** Controlled text; pair with `onChange`. */
  readonly value?: string;
  /** Uncontrolled starting text. */
  readonly defaultValue?: string;
  /** Called when the text changes, with the new text. */
  readonly onChange?: (value: string) => void;
  /** Controlled view; pair with `onViewChange`. */
  readonly view?: MarkdownView;
  /**
   * Uncontrolled starting view.
   * @default "split"
   */
  readonly defaultView?: MarkdownView;
  /** Called when the view changes, with the new view. */
  readonly onViewChange?: (view: MarkdownView) => void;
  /** Stores a pasted image and answers its URL; without it, pasting an image does nothing special. */
  readonly uploadImage?: ImageUploader;
}
/** Everything a markdown editor's markup needs. */
export interface MarkdownEditorController {
  readonly value: string;
  readonly setValue: (value: string) => void;
  readonly view: MarkdownView;
  readonly setView: (view: MarkdownView) => void;
  /** The keyboard engine the commands live on (the host's, or a local one). */
  readonly keyboard: Keyboard;
  /** Runs one command on the selection (or cycles the view). */
  readonly run: (id: MarkdownCommandId) => void;
  /** Applies any pure edit (`(state) => next`) to the text as one undoable change. */
  readonly edit: (make: (state: TextState) => TextState) => void;
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly textareaRef: RefObject<HTMLTextAreaElement | null>;
  readonly previewRef: RefObject<HTMLDivElement | null>;
  /** Caret line / column, words, characters, reading minutes. */
  readonly position: {
    readonly line: number;
    readonly column: number;
  };
  readonly stats: ReturnType<typeof textStats>;
  /** Props for the textarea (value, change, keys, paste, scroll sync). */
  readonly textareaProps: {
    readonly value: string;
    readonly onChange: (event: {
      readonly target: HTMLTextAreaElement;
    }) => void;
    readonly onSelect: (event: {
      readonly currentTarget: HTMLTextAreaElement;
    }) => void;
    readonly onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
    readonly onPaste: (event: ClipboardEvent<HTMLTextAreaElement>) => void;
    readonly onScroll: () => void;
  };
}
/** The markdown editor's state and behaviour, for any markup. */
export declare function useMarkdownEditor({ value: controlledValue, defaultValue, onChange, view: controlledView, defaultView, onViewChange, uploadImage }?: UseMarkdownEditorOptions): MarkdownEditorController;
//#endregion