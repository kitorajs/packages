//#region src/core/commands.d.ts
/** The category every editor command is listed under. */
export declare const EDITOR_CATEGORY = "Editor";
/** One bindable editor command. */
export interface EditorCommandInfo {
  readonly title: string;
  /** Default key in the keyboard kit's syntax (`Mod` = ⌘ on macOS, Ctrl elsewhere). */
  readonly key: string;
}
/** Rich-text commands (Tiptap). Marks and blocks the toolbar shows plus link, slash menu and export. */
export declare const RICH_TEXT_COMMANDS: {
  readonly "richText.bold": {
    readonly title: "Bold";
    readonly key: "Mod+B";
  };
  readonly "richText.italic": {
    readonly title: "Italic";
    readonly key: "Mod+I";
  };
  readonly "richText.underline": {
    readonly title: "Underline";
    readonly key: "Mod+U";
  };
  readonly "richText.strike": {
    readonly title: "Strikethrough";
    readonly key: "Mod+Shift+S";
  };
  readonly "richText.code": {
    readonly title: "Inline code";
    readonly key: "Mod+E";
  };
  readonly "richText.link": {
    readonly title: "Insert or edit link";
    readonly key: "Mod+K";
  };
  readonly "richText.heading1": {
    readonly title: "Heading 1";
    readonly key: "Mod+Alt+1";
  };
  readonly "richText.heading2": {
    readonly title: "Heading 2";
    readonly key: "Mod+Alt+2";
  };
  readonly "richText.heading3": {
    readonly title: "Heading 3";
    readonly key: "Mod+Alt+3";
  };
  readonly "richText.paragraph": {
    readonly title: "Paragraph";
    readonly key: "Mod+Alt+0";
  };
  readonly "richText.bulletList": {
    readonly title: "Bulleted list";
    readonly key: "Mod+Shift+8";
  };
  readonly "richText.orderedList": {
    readonly title: "Numbered list";
    readonly key: "Mod+Shift+7";
  };
  readonly "richText.taskList": {
    readonly title: "To-do list";
    readonly key: "Mod+Shift+9";
  };
  readonly "richText.quote": {
    readonly title: "Quote";
    readonly key: "Mod+Shift+B";
  };
  readonly "richText.codeBlock": {
    readonly title: "Code block";
    readonly key: "Mod+Alt+C";
  };
  readonly "richText.clearFormat": {
    readonly title: "Clear formatting";
    readonly key: "Mod+\\";
  };
};
/** Id of a rich-text editor command, a key of `RICH_TEXT_COMMANDS`. */
export type RichTextCommandId = keyof typeof RICH_TEXT_COMMANDS;
/** Markdown editor commands (textarea). Same keys as rich text where the meaning is the same. */
export declare const MARKDOWN_COMMANDS: {
  readonly "markdown.bold": {
    readonly title: "Bold";
    readonly key: "Mod+B";
  };
  readonly "markdown.italic": {
    readonly title: "Italic";
    readonly key: "Mod+I";
  };
  readonly "markdown.strike": {
    readonly title: "Strikethrough";
    readonly key: "Mod+Shift+S";
  };
  readonly "markdown.code": {
    readonly title: "Inline code";
    readonly key: "Mod+E";
  };
  readonly "markdown.link": {
    readonly title: "Insert link";
    readonly key: "Mod+K";
  };
  readonly "markdown.heading": {
    readonly title: "Heading";
    readonly key: "Mod+Alt+2";
  };
  readonly "markdown.bulletList": {
    readonly title: "Bulleted list";
    readonly key: "Mod+Shift+8";
  };
  readonly "markdown.orderedList": {
    readonly title: "Numbered list";
    readonly key: "Mod+Shift+7";
  };
  readonly "markdown.taskList": {
    readonly title: "Task list";
    readonly key: "Mod+Shift+9";
  };
  readonly "markdown.quote": {
    readonly title: "Quote";
    readonly key: "Mod+Shift+B";
  };
  readonly "markdown.togglePreview": {
    readonly title: "Cycle write / split / preview";
    readonly key: "Mod+Shift+P";
  };
};
/** Id of a markdown editor command, a key of `MARKDOWN_COMMANDS`. */
export type MarkdownCommandId = keyof typeof MARKDOWN_COMMANDS;
/** Code editor commands on top of CodeMirror's own keymap (which keeps undo, search, indent, comment). */
export declare const CODE_COMMANDS: {
  readonly "code.format": {
    readonly title: "Format document";
    readonly key: "Shift+Alt+F";
  };
  readonly "code.toggleWrap": {
    readonly title: "Toggle word wrap";
    readonly key: "Alt+Z";
  };
  readonly "code.save": {
    readonly title: "Save";
    readonly key: "Mod+S";
  };
};
/** Id of a code editor command, a key of `CODE_COMMANDS`. */
export type CodeCommandId = keyof typeof CODE_COMMANDS;
/** Whether `id` is a rich-text command id. */
export declare function isRichTextCommand(id: string): id is RichTextCommandId;
/** Whether `id` is a markdown command id. */
export declare function isMarkdownCommand(id: string): id is MarkdownCommandId;
/** Whether `id` is a code command id. */
export declare function isCodeCommand(id: string): id is CodeCommandId;
//#endregion