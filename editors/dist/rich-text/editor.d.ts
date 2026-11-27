import { LinkPolicy } from "../core/adapters.js";
import { RichTextCommandId } from "../core/commands.js";
import "../core/index.js";
import { ImageUploader } from "../dom/files.js";
import "../dom/index.js";
import { MentionItem, MentionSource } from "./mention-items.js";
import { SlashItem } from "./slash-items.js";
import { SuggestionStore } from "./suggestion-store.js";
import { ReactNode, Ref } from "react";
import { Keyboard } from "@kitora/keyboard";
import { Editor, JSONContent } from "@tiptap/react";
//#region src/rich-text/editor.d.ts
/** How a string `defaultContent` / `value` is read. */
export type RichTextContentType = "html" | "markdown";
/** What the ref exposes: the Tiptap editor plus format helpers. */
export interface RichTextEditorHandle {
  readonly editor: Editor | null;
  getMarkdown(): string;
  getHTML(): string;
  getJSON(): JSONContent | null;
  /** Replaces the document with markdown (an import). */
  setMarkdown(markdown: string): void;
  focus(): void;
}
/** The toolbar's view of the selection. */
export interface RichTextSelectionState {
  /** Whether the selection is bold. */
  readonly bold: boolean;
  /** Whether the selection is italic. */
  readonly italic: boolean;
  /** Whether the selection is underlined. */
  readonly underline: boolean;
  /** Whether the selection is struck through. */
  readonly strike: boolean;
  /** Whether the selection is inline code. */
  readonly code: boolean;
  /** Whether the selection is inside a link. */
  readonly link: boolean;
  /** The link's URL under the selection, or "" outside a link. */
  readonly href: string;
  /** The current block's type, as the "Text ▾" picker shows it. */
  readonly block: RichTextBlockKind;
  /** Whether the caret is in a bulleted list. */
  readonly bulletList: boolean;
  /** Whether the caret is in a numbered list. */
  readonly orderedList: boolean;
  /** Whether the caret is in a to-do list. */
  readonly taskList: boolean;
  /** Whether the caret is in a quote. */
  readonly quote: boolean;
  /** Whether the caret is in a code block. */
  readonly codeBlock: boolean;
  /** The current code block's language, or "" outside one. */
  readonly codeLanguage: string;
  /** Whether the caret is in a table. */
  readonly table: boolean;
  /** Whether there is a change to undo. */
  readonly canUndo: boolean;
  /** Whether there is a change to redo. */
  readonly canRedo: boolean;
  /** Word count of the whole document. */
  readonly words: number;
  /** Character count of the whole document. */
  readonly characters: number;
}
/** The block types the "Text ▾" picker switches between. */
export declare const RICH_TEXT_BLOCK_KINDS: readonly ["paragraph", "h1", "h2", "h3"];
/** A block type the "Text ▾" picker switches between: a paragraph or a heading level. */
export type RichTextBlockKind = (typeof RICH_TEXT_BLOCK_KINDS)[number];
/** Which open prompt sits under the toolbar. */
type PromptKind = "link" | "image";
/** Everything a rich-text part reads. `editor` and `state` are null until Tiptap has mounted (client only). */
export interface RichTextController {
  readonly editor: Editor | null;
  readonly state: RichTextSelectionState | null;
  readonly keyboard: Keyboard;
  readonly editable: boolean;
  readonly label: string;
  readonly linkPolicy: LinkPolicy;
  readonly prompt: {
    readonly kind: PromptKind;
    readonly draft: string;
  } | null;
  readonly setPrompt: (prompt: {
    readonly kind: PromptKind;
    readonly draft: string;
  } | null) => void;
  /** Opens the link prompt for the selection. */
  readonly openLink: () => void;
  /** Runs one command on the editor. */
  readonly run: (id: RichTextCommandId) => void;
  /** Opens the file picker for an image. */
  readonly pickImageFile: () => void;
  /** Opens the file picker for a markdown import. */
  readonly pickMarkdownFile: () => void;
  readonly slashStore: SuggestionStore<SlashItem>;
  readonly mentionStore: SuggestionStore<MentionItem>;
  readonly hasMentions: boolean;
}
/** The editor the enclosing `RichTextEditor.Root` provides. */
export declare function useRichTextContext(): RichTextController;
export interface RichTextRootProps {
  /** The first document: HTML or markdown text (see `contentType`), or Tiptap JSON. */
  readonly defaultContent?: string | JSONContent;
  /**
   * How a string `defaultContent` / `value` is parsed and `onValueChange` is written.
   * @default "html"
   */
  readonly contentType?: RichTextContentType;
  /** Controlled document (HTML or markdown, per `contentType`); pair with `onValueChange`. */
  readonly value?: string;
  /** Called after every change, with the document as a string in the `contentType` format. */
  readonly onValueChange?: (value: string) => void;
  /** Called after every change with the editor; read the format you store from it. */
  readonly onChange?: (editor: Editor) => void;
  /** Called once the editor exists (after mount), e.g. to read the starting markdown. */
  readonly onReady?: (editor: Editor) => void;
  /**
   * Shown in the empty document.
   * @default "Write, or type '/' for commands…"
   */
  readonly placeholder?: string;
  /**
   * Whether the document can be edited; when false, the toolbar and menus hide.
   * @default true
   */
  readonly editable?: boolean;
  /** Where "@" finds people. Without it, "@" is plain text. */
  readonly mentions?: MentionSource;
  /** The slash menu's items; default {@link DEFAULT_SLASH_ITEMS}. */
  readonly slashItems?: readonly SlashItem[];
  /** Stores a pasted, dropped or picked image and answers its URL. Default: an inline data URL. */
  readonly uploadImage?: ImageUploader;
  /**
   * What a typed, pasted or imported link may become; by default the kit's scheme allowlist.
   * @default `safeHref`
   */
  readonly linkPolicy?: LinkPolicy;
  /**
   * Accessible name of the document.
   * @default "Document"
   */
  readonly label?: string;
  /** Extra classes for the outer box. */
  readonly className?: string;
  /** The editor's parts: toolbar, content, menus, status bar. */
  readonly children: ReactNode;
  /** Receives the imperative handle: the Tiptap editor, markdown / HTML / JSON reads, markdown import and focus. */
  readonly ref?: Ref<RichTextEditorHandle>;
}
/** The Tiptap editor, the menus' stores, the keyboard commands and the outer box. Everything else is a child part. */
export declare function RichTextRoot({ defaultContent, contentType, value, onValueChange, onChange, onReady, placeholder, editable, mentions, slashItems, uploadImage, linkPolicy, label, className, children, ref }: RichTextRootProps): import("react/jsx-runtime").JSX.Element;
/** The formatting toolbar; a skeleton bar until the editor exists, nothing when read-only. */
export declare function RichTextToolbar({ label, className, children }: {
  /**
   * Accessible name of the toolbar.
   * @default "Formatting"
   */
  readonly label?: string;
  /** Extra classes for the toolbar. */
  readonly className?: string;
  /** The toolbar's buttons and menus. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Undo (ProseMirror's history; the tooltip shows its key). */
export declare function RichTextUndoButton({ className }: {
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Redo. */
export declare function RichTextRedoButton({ className }: {
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** A toolbar button for one keyboard-kit command: its title, its current key, its pressed state. */
export declare function RichTextCommandButton({ command, icon, className }: {
  /** The command the button runs; its title and key label the button. */
  readonly command: RichTextCommandId;
  /** Replaces the command's built-in icon. */
  readonly icon?: ReactNode;
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Inserts a 3 × 3 table with a header row. */
export declare function RichTextInsertTableButton({ className }: {
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Opens the file picker; the image goes through the root's `uploadImage`. */
export declare function RichTextInsertImageButton({ className }: {
  /** Extra classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** "Text ▾": turns the current block into a paragraph or a heading. */
export declare function RichTextBlockPicker({ className }: {
  /** Extra classes for the picker trigger. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** "…": markdown import / download / copy, and clear. */
export declare function RichTextMoreMenu({ className }: {
  /** Extra classes for the menu trigger. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The link / image URL prompt under the toolbar, while one is open. Enter applies, Esc cancels; an empty link removes it. */
export declare function RichTextPromptBar({ className }: {
  /** Extra classes for the prompt bar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Extra controls while the caret is in a table (rows, columns, merge) or a code block (language). */
export declare function RichTextContextBar({ className }: {
  /** Extra classes for the context bar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The scrolling document. A click on the empty area below the text puts the caret at the end. */
export declare function RichTextContent({ minHeight, maxHeight, className }: {
  /**
   * Minimum height of the document area, in px.
   * @default 160
   */
  readonly minHeight?: number;
  /** Maximum height of the document area, in px; past it, the document scrolls. */
  readonly maxHeight?: number;
  /** Extra classes for the scrolling area. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The bubble menu over a text selection: marks, link, and turning the block into a heading. */
export declare function RichTextBubbleMenu({ className }: {
  /** Extra classes for the bubble menu. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Words and characters; `children` replaces the content (a render slot). */
export declare function RichTextStatusBar({ className, children }: {
  /** Extra classes for the status bar. */
  readonly className?: string;
  /** Renders the bar's content from the selection state, in place of the word and character counts. */
  readonly children?: (state: RichTextSelectionState) => ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** The "/" menu; `renderItem` replaces a row's look. */
export declare function RichTextSlashMenu({ className, renderItem }: {
  /** Extra classes for the menu popup. */
  readonly className?: string;
  /** Draws one row's content, with whether the row is highlighted; replaces the icon, title and description row. */
  readonly renderItem?: (item: SlashItem, active: boolean) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The "@" menu (nothing without a `mentions` source); `renderItem` replaces a row's look. */
export declare function RichTextMentionMenu({ className, renderItem }: {
  /** Extra classes for the menu popup. */
  readonly className?: string;
  /** Draws one row's content, with whether the row is highlighted; replaces the avatar and name row. */
  readonly renderItem?: (item: MentionItem, active: boolean) => ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Per-part classes for the preset. */
export interface RichTextEditorClassNames {
  readonly toolbar?: string;
  readonly content?: string;
  readonly statusBar?: string;
  readonly bubbleMenu?: string;
}
export interface RichTextEditorProps extends Omit<RichTextRootProps, "children"> {
  /**
   * Whether to show the toolbar.
   * @default true
   */
  readonly toolbar?: boolean;
  /**
   * Whether to show the bubble menu over a text selection.
   * @default true
   */
  readonly bubbleMenu?: boolean;
  /**
   * Whether to show the status bar.
   * @default true
   */
  readonly statusBar?: boolean;
  /** Extra toolbar items, placed at its end (a Save button, a share menu). */
  readonly toolbarEnd?: ReactNode;
  /** Minimum height of the scrolling document area, in px. */
  readonly minHeight?: number;
  /** Maximum height of the scrolling document area, in px. */
  readonly maxHeight?: number;
  /** Extra classes for each part (toolbar, content, status bar, bubble menu). */
  readonly classNames?: RichTextEditorClassNames;
}
/** The preset: a Tiptap rich-text editor with the kit's toolbar, menus and shortcuts, built only from the public parts. */
export declare function RichTextEditorPreset({ toolbar, bubbleMenu, statusBar, toolbarEnd, minHeight, maxHeight, classNames, ...root }: RichTextEditorProps): import("react/jsx-runtime").JSX.Element;
/** The preset under its established name, with every part as a static (`RichTextEditor.Root`, …). */
export declare const RichTextEditor: typeof RichTextEditorPreset & {
  Root: typeof RichTextRoot;
  Toolbar: typeof RichTextToolbar;
  UndoButton: typeof RichTextUndoButton;
  RedoButton: typeof RichTextRedoButton;
  BlockPicker: typeof RichTextBlockPicker;
  CommandButton: typeof RichTextCommandButton;
  InsertTableButton: typeof RichTextInsertTableButton;
  InsertImageButton: typeof RichTextInsertImageButton;
  MoreMenu: typeof RichTextMoreMenu;
  PromptBar: typeof RichTextPromptBar;
  ContextBar: typeof RichTextContextBar;
  Content: typeof RichTextContent;
  BubbleMenu: typeof RichTextBubbleMenu;
  StatusBar: typeof RichTextStatusBar;
  SlashMenu: typeof RichTextSlashMenu;
  MentionMenu: typeof RichTextMentionMenu;
};
//#endregion
export {};