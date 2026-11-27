import { MarkdownCommandId } from "../core/commands.js";
import { TextState } from "../core/text-edits.js";
import { MARKDOWN_VIEWS, MarkdownView } from "../core/markdown-edits.js";
import "../core/index.js";
import { MarkdownEditorController, UseMarkdownEditorOptions } from "../react/use-markdown-editor.js";
import "../react/index.js";
import { MarkdownPreviewProps } from "./preview.js";
import { ReactNode, Ref } from "react";
//#region src/markdown/editor.d.ts
/** What the ref exposes. */
export interface MarkdownEditorHandle {
  readonly textarea: HTMLTextAreaElement | null;
  /** Runs one formatting command on the selection. */
  run(id: MarkdownCommandId): void;
  focus(): void;
}
/** The editor the enclosing `MarkdownEditor.Root` provides. */
export declare function useMarkdownEditorContext(): MarkdownEditorController;
export interface MarkdownEditorRootProps extends UseMarkdownEditorOptions {
  /** Extra classes for the outer box. */
  readonly className?: string;
  /** The editor's parts: toolbar, panes, status bar. */
  readonly children: ReactNode;
  /** Receives the imperative handle: the textarea, run a command, focus. */
  readonly ref?: Ref<MarkdownEditorHandle>;
}
/** The editor's state and its outer box. Everything else is a child part. */
export declare function MarkdownEditorRoot({ className, children, ref, ...options }: MarkdownEditorRootProps): import("react/jsx-runtime").JSX.Element;
/** The formatting toolbar, labelled and wired to the textarea. */
export declare function MarkdownEditorToolbar({ label, className, children }: {
  /**
   * Accessible name of the toolbar.
   * @default "Markdown formatting"
   */
  readonly label?: string;
  /** Extra classes for the toolbar. */
  readonly className?: string;
  /** The toolbar's buttons and view switch. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** A toolbar button for one keyboard-kit command, with its current key in the tooltip. Disabled in preview-only view. */
export declare function MarkdownEditorCommandButton({ command, icon, className }: {
  /** The command the button runs; its title and key label the button. */
  readonly command: MarkdownCommandId;
  /** Replaces the command's built-in icon. */
  readonly icon?: ReactNode;
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A toolbar button that applies any pure text edit (`insertTable`, your own template). */
export declare function MarkdownEditorEditButton({ label, edit, icon, className }: {
  /** Accessible name and tooltip. */
  readonly label: string;
  /** The pure edit to apply: takes the text and selection, returns the next ones. */
  readonly edit: (state: TextState) => TextState;
  /** The button's icon. */
  readonly icon: ReactNode;
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Write | Split | Preview, as three pressed-state buttons in the toolbar's roving order. */
export declare function MarkdownEditorViewSwitch({ className }: {
  /** Extra classes for the button group. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The editing area: one column, or two in split view (stacked on phones). */
export declare function MarkdownEditorPanes({ height, className, children }: {
  /**
   * Height of the editing area, in px; both panes scroll inside it.
   * @default 320
   */
  readonly height?: number;
  /** Extra classes for the panes grid. */
  readonly className?: string;
  /** The panes: the textarea and the preview. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The textarea; hidden in preview-only view. */
export declare function MarkdownEditorTextarea({ label, placeholder, className }: {
  /**
   * Accessible name of the textarea.
   * @default "Markdown"
   */
  readonly label?: string;
  /**
   * Shown while the textarea is empty.
   * @default "Write markdown…"
   */
  readonly placeholder?: string;
  /** Extra classes for the textarea. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The live preview of the text; absent in write-only view. Takes the renderer's seams (`linkPolicy`, `components`). */
export declare function MarkdownEditorPreview({ className, ...preview }: Omit<MarkdownPreviewProps, "markdown">): import("react/jsx-runtime").JSX.Element | null;
/** Caret, words, characters and reading time; `children` replaces the content (a render slot). */
export declare function MarkdownEditorStatusBar({ className, children }: {
  /** Extra classes for the status bar. */
  readonly className?: string;
  /** Renders the bar's content from the editor's controller, in place of caret, words, characters and reading time. */
  readonly children?: (controller: MarkdownEditorController) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Per-part classes for the preset. */
export interface MarkdownEditorClassNames {
  readonly toolbar?: string;
  readonly panes?: string;
  readonly textarea?: string;
  readonly preview?: string;
  readonly statusBar?: string;
}
export interface MarkdownEditorProps extends UseMarkdownEditorOptions {
  /** Shown while the textarea is empty. */
  readonly placeholder?: string;
  /** Accessible name of the text area; default `"Markdown"`. */
  readonly label?: string;
  /** Extra toolbar items, placed at its end before the view switch. */
  readonly toolbarEnd?: ReactNode;
  /**
   * Whether to show the status bar.
   * @default true
   */
  readonly statusBar?: boolean;
  /** Height of the editing area in px (both panes scroll inside it). */
  readonly height?: number;
  /** The preview's seams. */
  readonly previewProps?: Omit<MarkdownPreviewProps, "markdown" | "className">;
  /** Extra classes for the outer box. */
  readonly className?: string;
  /** Extra classes for each part (toolbar, panes, textarea, preview, status bar). */
  readonly classNames?: MarkdownEditorClassNames;
  /** Receives the imperative handle: the textarea, run a command, focus. */
  readonly ref?: Ref<MarkdownEditorHandle>;
}
/** The preset: a markdown textarea with toolbar, shortcuts and live preview, built only from the public parts. */
export declare function MarkdownEditorPreset({ placeholder, label, toolbarEnd, statusBar, height, previewProps, className, classNames, ref, ...options }: MarkdownEditorProps): import("react/jsx-runtime").JSX.Element;
/** The preset, with every part as a static (`MarkdownEditor.Root`, `MarkdownEditor.Toolbar`, …) for composing your own. */
export declare const MarkdownEditor: typeof MarkdownEditorPreset & {
  Root: typeof MarkdownEditorRoot;
  Toolbar: typeof MarkdownEditorToolbar;
  CommandButton: typeof MarkdownEditorCommandButton;
  EditButton: typeof MarkdownEditorEditButton;
  ViewSwitch: typeof MarkdownEditorViewSwitch;
  Panes: typeof MarkdownEditorPanes;
  Textarea: typeof MarkdownEditorTextarea;
  Preview: typeof MarkdownEditorPreview;
  StatusBar: typeof MarkdownEditorStatusBar;
};
//#endregion
export { MARKDOWN_VIEWS, type MarkdownView };