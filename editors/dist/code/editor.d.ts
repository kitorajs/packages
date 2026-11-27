import { CodeLanguage } from "../core/language.js";
import { CodeFormatter, defaultFormatter } from "../core/adapters.js";
import { CodeCommandId } from "../core/commands.js";
import "../core/index.js";
import { ReactNode, Ref, RefObject } from "react";
import { Keyboard } from "@kitora/keyboard";
import { CompletionSource } from "@codemirror/autocomplete";
import { Diagnostic } from "@codemirror/lint";
import { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
//#region src/code/editor.d.ts
/** What the ref exposes. */
export interface CodeEditorHandle {
  readonly view: EditorView | null;
  getValue(): string;
  /** Replaces the document as one undoable change. */
  setValue(value: string): void;
  focus(): void;
}
export interface CodeEditorRootProps {
  /** Controlled document; pair with `onChange`. */
  readonly value?: string;
  /**
   * Uncontrolled starting document.
   * @default ""
   */
  readonly defaultValue?: string;
  /** Called when the document changes, with the new text. */
  readonly onChange?: (value: string) => void;
  /** The language; wins whenever it changes. Default from `filename`, else plain text. */
  readonly language?: CodeLanguage;
  /** Uncontrolled starting language (when `language` is not given). */
  readonly defaultLanguage?: CodeLanguage;
  /** Called when the user picks another language in the header. */
  readonly onLanguageChange?: (language: CodeLanguage) => void;
  /** Shown in the header, and picks the language when neither `language` nor `defaultLanguage` is given. */
  readonly filename?: string;
  /**
   * Whether the document is read-only; hides the format and save buttons.
   * @default false
   */
  readonly readOnly?: boolean;
  /**
   * Whether to show the line-number gutter.
   * @default true
   */
  readonly lineNumbers?: boolean;
  /** Controlled soft-wrap; pair with `onWrapChange`. */
  readonly wrap?: boolean;
  /**
   * Uncontrolled soft-wrap start value (Alt+Z toggles).
   * @default false
   */
  readonly defaultWrap?: boolean;
  /** Called when soft wrap is toggled, with the new state. */
  readonly onWrapChange?: (wrap: boolean) => void;
  /**
   * Formats the document on Shift+Alt+F and the Format button. By default JSON is pretty-printed; `null` turns formatting off.
   * @default `defaultFormatter`
   */
  readonly format?: CodeFormatter | null;
  /** Diagnostics for the document, on top of the built-in JSON check. */
  readonly lint?: (code: string) => readonly Diagnostic[] | Promise<readonly Diagnostic[]>;
  /** Extra completions (keywords, your API's names). */
  readonly completions?: CompletionSource;
  /** Mod+S. Without it, the shortcut is still claimed so the browser's Save page dialog never opens. */
  readonly onSave?: (value: string) => void;
  /** Shown while the document is empty. */
  readonly placeholder?: string;
  /** Accessible name; default the file name, else `"Code"`. */
  readonly label?: string;
  /** Extra CodeMirror extensions (the escape hatch: vim mode, collaboration, a custom theme). */
  readonly extensions?: Extension;
  /** Extra classes for the outer box. */
  readonly className?: string;
  /** The editor's parts: header, surface, status bar. */
  readonly children: ReactNode;
  /** Receives the imperative handle: the CodeMirror view, read and set the document, focus. */
  readonly ref?: Ref<CodeEditorHandle>;
}
/** The caret as the status bar shows it. */
export interface CodeCursor {
  readonly line: number;
  readonly column: number;
  /** Selected characters over every range. */
  readonly selected: number;
}
/** Everything a code editor part reads. */
export interface CodeEditorController {
  readonly view: RefObject<EditorView | null>;
  readonly keyboard: Keyboard;
  readonly filename: string | undefined;
  readonly language: CodeLanguage;
  readonly setLanguage: (language: CodeLanguage) => void;
  readonly wrap: boolean;
  readonly setWrap: (wrap: boolean) => void;
  readonly readOnly: boolean;
  readonly canFormat: boolean;
  readonly canSave: boolean;
  readonly cursor: CodeCursor;
  readonly diagnostics: number;
  readonly run: (id: CodeCommandId) => void;
  /** Where the Surface part mounts CodeMirror. */
  readonly mount: (element: HTMLDivElement | null) => void;
}
/** The editor the enclosing `CodeEditor.Root` provides. */
export declare function useCodeEditorContext(): CodeEditorController;
/** The editor's state, its CodeMirror view and its outer box. Everything else is a child part. */
export declare function CodeEditorRoot({ value, defaultValue, onChange, language: languageProp, defaultLanguage, filename, onLanguageChange, readOnly, lineNumbers: showLineNumbers, wrap: wrapProp, defaultWrap, onWrapChange, format, lint, completions, onSave, placeholder, label, extensions, className, children, ref }: CodeEditorRootProps): import("react/jsx-runtime").JSX.Element;
/** The bar above the code. */
export declare function CodeEditorHeader({ className, children }: {
  /** Extra classes for the header bar. */
  readonly className?: string;
  /** The header's items: file name, language picker, buttons. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The file name (nothing when the editor has none). */
export declare function CodeEditorFilename({ className }: {
  /** Extra classes for the file name. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The language picker: a menu of the kit's languages. */
export declare function CodeEditorLanguagePicker({ className, languages }: {
  /** Extra classes for the picker trigger. */
  readonly className?: string;
  /**
   * The languages the menu offers, in order; by default every language the kit highlights.
   * @default ["typescript", "javascript", "json", "css", "html", "markdown", "python", "sql", "go", "rust", "bash", "yaml", "plaintext"]
   */
  readonly languages?: readonly CodeLanguage[];
}): import("react/jsx-runtime").JSX.Element;
/** Toggles soft wrap (Alt+Z). */
export declare function CodeEditorWrapButton({ className, icon }: {
  /** Extra classes for the button. */
  readonly className?: string;
  /** Replaces the button's built-in icon. */
  readonly icon?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Formats the document (Shift+Alt+F); absent when formatting is off or the editor is read-only. */
export declare function CodeEditorFormatButton({ className, icon }: {
  /** Extra classes for the button. */
  readonly className?: string;
  /** Replaces the button's built-in icon. */
  readonly icon?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Saves (Mod+S); absent without `onSave` or when read-only. */
export declare function CodeEditorSaveButton({ className, icon }: {
  /** Extra classes for the button. */
  readonly className?: string;
  /** Replaces the button's built-in icon. */
  readonly icon?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Where CodeMirror mounts; sizes the scrolling area. */
export declare function CodeEditorSurface({ height, minHeight, maxHeight, className }: {
  /** Fixed height of the editing area, in px. */
  readonly height?: number;
  /** Minimum height of the editing area, in px. */
  readonly minHeight?: number;
  /** Maximum height of the editing area, in px; past it, the code scrolls. */
  readonly maxHeight?: number;
  /** Extra classes for the editing area. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Caret, problems, language and wrap; `children` replaces the content (a render slot). */
export declare function CodeEditorStatusBar({ className, children }: {
  /** Extra classes for the status bar. */
  readonly className?: string;
  /** Renders the bar's content from the editor's controller, in place of caret, problems, language and wrap. */
  readonly children?: (controller: CodeEditorController) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Per-part classes for the preset. */
export interface CodeEditorClassNames {
  readonly header?: string;
  readonly surface?: string;
  readonly statusBar?: string;
}
export interface CodeEditorProps extends Omit<CodeEditorRootProps, "children"> {
  /** Show the header bar (file name, language, wrap, format, save); default true when `filename` is given. */
  readonly header?: boolean;
  /** Extra header items, placed after the file name and before the language picker. */
  readonly headerEnd?: ReactNode;
  /**
   * Whether to show the status bar.
   * @default true
   */
  readonly statusBar?: boolean;
  /** Fixed height of the editing area, in px. */
  readonly height?: number;
  /** Minimum height of the editing area, in px. */
  readonly minHeight?: number;
  /** Maximum height of the editing area, in px. */
  readonly maxHeight?: number;
  /** Extra classes for each part (header, surface, status bar). */
  readonly classNames?: CodeEditorClassNames;
}
/** The preset: a CodeMirror 6 editor with the kit's chrome, built only from the public parts. */
export declare function CodeEditorPreset({ header, headerEnd, statusBar, height, minHeight, maxHeight, classNames, ...root }: CodeEditorProps): import("react/jsx-runtime").JSX.Element;
/** The preset, with every part as a static (`CodeEditor.Root`, `CodeEditor.Surface`, …) for composing your own. */
export declare const CodeEditor: typeof CodeEditorPreset & {
  Root: typeof CodeEditorRoot;
  Header: typeof CodeEditorHeader;
  Filename: typeof CodeEditorFilename;
  LanguagePicker: typeof CodeEditorLanguagePicker;
  WrapButton: typeof CodeEditorWrapButton;
  FormatButton: typeof CodeEditorFormatButton;
  SaveButton: typeof CodeEditorSaveButton;
  Surface: typeof CodeEditorSurface;
  StatusBar: typeof CodeEditorStatusBar;
};
//#endregion
export { type CodeFormatter, defaultFormatter };