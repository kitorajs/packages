"use client";
import { MARKDOWN_COMMANDS } from "../core/commands.js";
import { MARKDOWN_VIEWS, MARKDOWN_VIEW_LABEL, insertCodeFence, insertImage, insertTable } from "../core/markdown-edits.js";
import { useCommandKey } from "../react/keyboard.js";
import { useMarkdownEditor } from "../react/use-markdown-editor.js";
import { EditorToolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer } from "../ui/toolbar.js";
import { MarkdownPreview } from "./preview.js";
import { createContext, use, useId, useImperativeHandle } from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Bold, CheckSquare, Code, Code2, Columns2, Eye, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, PenLine, Quote, Strikethrough, Table } from "lucide-react";
//#region src/markdown/editor.tsx
const MarkdownEditorContext = /* @__PURE__ */ createContext(null);
/** The editor the enclosing `MarkdownEditor.Root` provides. */
function useMarkdownEditorContext() {
	const context = use(MarkdownEditorContext);
	if (!context) throw new Error("editors: MarkdownEditor parts must sit inside <MarkdownEditor.Root>");
	return context.controller;
}
function useTextareaId() {
	const context = use(MarkdownEditorContext);
	if (!context) throw new Error("editors: MarkdownEditor parts must sit inside <MarkdownEditor.Root>");
	return context.textareaId;
}
/** The editor's state and its outer box. Everything else is a child part. */
function MarkdownEditorRoot({ className, children, ref, ...options }) {
	const controller = useMarkdownEditor(options);
	const textareaId = useId();
	const { run, textareaRef } = controller;
	useImperativeHandle(ref, () => ({
		get textarea() {
			return textareaRef.current;
		},
		run,
		focus: () => textareaRef.current?.focus()
	}), [run, textareaRef]);
	return /* @__PURE__ */ jsx(MarkdownEditorContext, {
		value: {
			controller,
			textareaId
		},
		children: /* @__PURE__ */ jsx("div", {
			ref: controller.rootRef,
			"data-editor": "markdown",
			"data-view": controller.view,
			className: cn("flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-background text-[13px] focus-within:border-ring/60", className),
			children
		})
	});
}
/** The formatting toolbar, labelled and wired to the textarea. */
function MarkdownEditorToolbar({ label = "Markdown formatting", className, children }) {
	const textareaId = useTextareaId();
	return /* @__PURE__ */ jsx(EditorToolbar, {
		label,
		controls: textareaId,
		className,
		children
	});
}
/** The icon each command's button shows by default. */
const COMMAND_ICON = {
	"markdown.heading": /* @__PURE__ */ jsx(Heading2, { className: "size-3.5" }),
	"markdown.bold": /* @__PURE__ */ jsx(Bold, { className: "size-3.5" }),
	"markdown.italic": /* @__PURE__ */ jsx(Italic, { className: "size-3.5" }),
	"markdown.strike": /* @__PURE__ */ jsx(Strikethrough, { className: "size-3.5" }),
	"markdown.code": /* @__PURE__ */ jsx(Code, { className: "size-3.5" }),
	"markdown.link": /* @__PURE__ */ jsx(Link2, { className: "size-3.5" }),
	"markdown.bulletList": /* @__PURE__ */ jsx(List, { className: "size-3.5" }),
	"markdown.orderedList": /* @__PURE__ */ jsx(ListOrdered, { className: "size-3.5" }),
	"markdown.taskList": /* @__PURE__ */ jsx(CheckSquare, { className: "size-3.5" }),
	"markdown.quote": /* @__PURE__ */ jsx(Quote, { className: "size-3.5" }),
	"markdown.togglePreview": /* @__PURE__ */ jsx(Eye, { className: "size-3.5" })
};
/** A toolbar button for one keyboard-kit command, with its current key in the tooltip. Disabled in preview-only view. */
function MarkdownEditorCommandButton({ command, icon, className }) {
	const { keyboard, run, view } = useMarkdownEditorContext();
	const key = useCommandKey(keyboard, command);
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: MARKDOWN_COMMANDS[command].title,
		keyText: key.text,
		"aria-keyshortcuts": key.aria,
		disabled: view === "preview",
		onClick: () => run(command),
		className,
		children: icon ?? COMMAND_ICON[command]
	});
}
/** A toolbar button that applies any pure text edit (`insertTable`, your own template). */
function MarkdownEditorEditButton({ label, edit, icon, className }) {
	const controller = useMarkdownEditorContext();
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label,
		disabled: controller.view === "preview",
		onClick: () => controller.edit(edit),
		className,
		children: icon
	});
}
const VIEW_ICON = {
	write: /* @__PURE__ */ jsx(PenLine, { className: "size-3.5" }),
	split: /* @__PURE__ */ jsx(Columns2, { className: "size-3.5" }),
	preview: /* @__PURE__ */ jsx(Eye, { className: "size-3.5" })
};
/** Write | Split | Preview, as three pressed-state buttons in the toolbar's roving order. */
function MarkdownEditorViewSwitch({ className }) {
	const { keyboard, view, setView } = useMarkdownEditorContext();
	const key = useCommandKey(keyboard, "markdown.togglePreview");
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"aria-label": "View",
		className: cn("flex items-center gap-px rounded-md border border-border p-px", className),
		children: MARKDOWN_VIEWS.map((option) => /* @__PURE__ */ jsxs(ToolbarButton, {
			label: MARKDOWN_VIEW_LABEL[option],
			keyText: key.text,
			pressed: view === option,
			onClick: () => setView(option),
			className: "h-5 px-1.5",
			children: [VIEW_ICON[option], /* @__PURE__ */ jsx("span", {
				className: "hidden md:inline",
				children: MARKDOWN_VIEW_LABEL[option]
			})]
		}, option))
	});
}
/** Default height of the panes, in px. */
const DEFAULT_HEIGHT = 320;
/** The editing area: one column, or two in split view (stacked on phones). */
function MarkdownEditorPanes({ height = DEFAULT_HEIGHT, className, children }) {
	const { view } = useMarkdownEditorContext();
	return /* @__PURE__ */ jsx("div", {
		className: cn("grid min-h-0", view === "split" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1", className),
		style: { height },
		children
	});
}
/** The textarea; hidden in preview-only view. */
function MarkdownEditorTextarea({ label = "Markdown", placeholder = "Write markdown…", className }) {
	const { textareaRef, textareaProps, view } = useMarkdownEditorContext();
	const textareaId = useTextareaId();
	return /* @__PURE__ */ jsx("textarea", {
		ref: textareaRef,
		id: textareaId,
		"aria-label": label,
		placeholder,
		spellCheck: true,
		hidden: view === "preview",
		...textareaProps,
		className: cn("h-full min-h-0 w-full resize-none bg-transparent px-4 py-3 font-mono text-[12.5px] leading-[1.65] text-foreground outline-none placeholder:text-muted-foreground/70", view === "split" && "border-b border-border sm:border-e sm:border-b-0", className)
	});
}
/** The live preview of the text; absent in write-only view. Takes the renderer's seams (`linkPolicy`, `components`). */
function MarkdownEditorPreview({ className, ...preview }) {
	const { previewRef, value, view } = useMarkdownEditorContext();
	if (view === "write") return null;
	return /* @__PURE__ */ jsx("div", {
		ref: previewRef,
		className: cn("h-full min-h-0 overflow-y-auto px-4 py-3", className),
		"aria-label": "Preview",
		role: "region",
		tabIndex: view === "preview" ? 0 : -1,
		children: /* @__PURE__ */ jsx(MarkdownPreview, {
			markdown: value,
			...preview
		})
	});
}
/** Caret, words, characters and reading time; `children` replaces the content (a render slot). */
function MarkdownEditorStatusBar({ className, children }) {
	const controller = useMarkdownEditorContext();
	const { position, stats } = controller;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-6 shrink-0 items-center gap-3 border-t border-border px-3 text-[11px] text-muted-foreground tabular-nums", className),
		children: children ? children(controller) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("span", { children: [
				"Ln ",
				position.line,
				", Col ",
				position.column
			] }),
			/* @__PURE__ */ jsxs("span", { children: [stats.words.toLocaleString(), " words"] }),
			/* @__PURE__ */ jsxs("span", { children: [stats.characters.toLocaleString(), " characters"] }),
			/* @__PURE__ */ jsxs("span", {
				className: "ms-auto",
				children: [stats.readingMinutes, " min read"]
			})
		] })
	});
}
/** The preset: a markdown textarea with toolbar, shortcuts and live preview, built only from the public parts. */
function MarkdownEditorPreset({ placeholder, label, toolbarEnd, statusBar = true, height, previewProps, className, classNames, ref, ...options }) {
	return /* @__PURE__ */ jsxs(MarkdownEditorRoot, {
		...options,
		className,
		ref,
		children: [
			/* @__PURE__ */ jsxs(MarkdownEditorToolbar, {
				className: classNames?.toolbar,
				children: [
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.heading" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.bold" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.italic" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.strike" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.code" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.link" }),
					/* @__PURE__ */ jsx(ToolbarSeparator, {}),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.bulletList" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.orderedList" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.taskList" }),
					/* @__PURE__ */ jsx(MarkdownEditorCommandButton, { command: "markdown.quote" }),
					/* @__PURE__ */ jsx(MarkdownEditorEditButton, {
						label: "Code block",
						edit: (state) => insertCodeFence(state),
						icon: /* @__PURE__ */ jsx(Code2, { className: "size-3.5" })
					}),
					/* @__PURE__ */ jsx(MarkdownEditorEditButton, {
						label: "Insert table",
						edit: insertTable,
						icon: /* @__PURE__ */ jsx(Table, { className: "size-3.5" })
					}),
					/* @__PURE__ */ jsx(MarkdownEditorEditButton, {
						label: "Insert image",
						edit: insertImage,
						icon: /* @__PURE__ */ jsx(ImagePlus, { className: "size-3.5" })
					}),
					/* @__PURE__ */ jsx(ToolbarSpacer, {}),
					toolbarEnd,
					/* @__PURE__ */ jsx(MarkdownEditorViewSwitch, {})
				]
			}),
			/* @__PURE__ */ jsxs(MarkdownEditorPanes, {
				height,
				className: classNames?.panes,
				children: [/* @__PURE__ */ jsx(MarkdownEditorTextarea, {
					label,
					placeholder,
					className: classNames?.textarea
				}), /* @__PURE__ */ jsx(MarkdownEditorPreview, {
					...previewProps,
					className: classNames?.preview
				})]
			}),
			statusBar ? /* @__PURE__ */ jsx(MarkdownEditorStatusBar, { className: classNames?.statusBar }) : null
		]
	});
}
/** The preset, with every part as a static (`MarkdownEditor.Root`, `MarkdownEditor.Toolbar`, …) for composing your own. */
const MarkdownEditor = /* @__PURE__ */ Object.assign(MarkdownEditorPreset, {
	Root: MarkdownEditorRoot,
	Toolbar: MarkdownEditorToolbar,
	CommandButton: MarkdownEditorCommandButton,
	EditButton: MarkdownEditorEditButton,
	ViewSwitch: MarkdownEditorViewSwitch,
	Panes: MarkdownEditorPanes,
	Textarea: MarkdownEditorTextarea,
	Preview: MarkdownEditorPreview,
	StatusBar: MarkdownEditorStatusBar
});
//#endregion
export { MARKDOWN_VIEWS, MarkdownEditor, MarkdownEditorCommandButton, MarkdownEditorEditButton, MarkdownEditorPanes, MarkdownEditorPreset, MarkdownEditorPreview, MarkdownEditorRoot, MarkdownEditorStatusBar, MarkdownEditorTextarea, MarkdownEditorToolbar, MarkdownEditorViewSwitch, useMarkdownEditorContext };
