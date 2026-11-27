//#region src/core/commands.ts
/** The category every editor command is listed under. */
const EDITOR_CATEGORY = "Editor";
/** Rich-text commands (Tiptap). Marks and blocks the toolbar shows plus link, slash menu and export. */
const RICH_TEXT_COMMANDS = {
	"richText.bold": {
		title: "Bold",
		key: "Mod+B"
	},
	"richText.italic": {
		title: "Italic",
		key: "Mod+I"
	},
	"richText.underline": {
		title: "Underline",
		key: "Mod+U"
	},
	"richText.strike": {
		title: "Strikethrough",
		key: "Mod+Shift+S"
	},
	"richText.code": {
		title: "Inline code",
		key: "Mod+E"
	},
	"richText.link": {
		title: "Insert or edit link",
		key: "Mod+K"
	},
	"richText.heading1": {
		title: "Heading 1",
		key: "Mod+Alt+1"
	},
	"richText.heading2": {
		title: "Heading 2",
		key: "Mod+Alt+2"
	},
	"richText.heading3": {
		title: "Heading 3",
		key: "Mod+Alt+3"
	},
	"richText.paragraph": {
		title: "Paragraph",
		key: "Mod+Alt+0"
	},
	"richText.bulletList": {
		title: "Bulleted list",
		key: "Mod+Shift+8"
	},
	"richText.orderedList": {
		title: "Numbered list",
		key: "Mod+Shift+7"
	},
	"richText.taskList": {
		title: "To-do list",
		key: "Mod+Shift+9"
	},
	"richText.quote": {
		title: "Quote",
		key: "Mod+Shift+B"
	},
	"richText.codeBlock": {
		title: "Code block",
		key: "Mod+Alt+C"
	},
	"richText.clearFormat": {
		title: "Clear formatting",
		key: "Mod+\\"
	}
};
/** Markdown editor commands (textarea). Same keys as rich text where the meaning is the same. */
const MARKDOWN_COMMANDS = {
	"markdown.bold": {
		title: "Bold",
		key: "Mod+B"
	},
	"markdown.italic": {
		title: "Italic",
		key: "Mod+I"
	},
	"markdown.strike": {
		title: "Strikethrough",
		key: "Mod+Shift+S"
	},
	"markdown.code": {
		title: "Inline code",
		key: "Mod+E"
	},
	"markdown.link": {
		title: "Insert link",
		key: "Mod+K"
	},
	"markdown.heading": {
		title: "Heading",
		key: "Mod+Alt+2"
	},
	"markdown.bulletList": {
		title: "Bulleted list",
		key: "Mod+Shift+8"
	},
	"markdown.orderedList": {
		title: "Numbered list",
		key: "Mod+Shift+7"
	},
	"markdown.taskList": {
		title: "Task list",
		key: "Mod+Shift+9"
	},
	"markdown.quote": {
		title: "Quote",
		key: "Mod+Shift+B"
	},
	"markdown.togglePreview": {
		title: "Cycle write / split / preview",
		key: "Mod+Shift+P"
	}
};
/** Code editor commands on top of CodeMirror's own keymap (which keeps undo, search, indent, comment). */
const CODE_COMMANDS = {
	"code.format": {
		title: "Format document",
		key: "Shift+Alt+F"
	},
	"code.toggleWrap": {
		title: "Toggle word wrap",
		key: "Alt+Z"
	},
	"code.save": {
		title: "Save",
		key: "Mod+S"
	}
};
/** Whether `id` is a rich-text command id. */
function isRichTextCommand(id) {
	return id in RICH_TEXT_COMMANDS;
}
/** Whether `id` is a markdown command id. */
function isMarkdownCommand(id) {
	return id in MARKDOWN_COMMANDS;
}
/** Whether `id` is a code command id. */
function isCodeCommand(id) {
	return id in CODE_COMMANDS;
}
//#endregion
export { CODE_COMMANDS, EDITOR_CATEGORY, MARKDOWN_COMMANDS, RICH_TEXT_COMMANDS, isCodeCommand, isMarkdownCommand, isRichTextCommand };
