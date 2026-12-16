"use client";
import { RICH_TEXT_COMMANDS, isRichTextCommand } from "../core/commands.js";
import { CODE_LANGUAGES, LANGUAGE_INFO, isCodeLanguage } from "../core/language.js";
import { safeHref } from "../core/link.js";
import { dataUrlUploader, downloadText, imageFiles } from "../dom/files.js";
import { useCommandKey, useEditorCommands, usePlatformKeyText } from "../react/keyboard.js";
import { useHighlighter } from "../ui/highlight.js";
import { PROSE_CLASS } from "../ui/prose.js";
import { EDITOR_FRAME_CLASS, EDITOR_STATUS_BAR_CLASS } from "../shell/shell.js";
import { EditorToolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer } from "../ui/toolbar.js";
import { codeHighlightExtension, codeHighlightKey } from "./code-highlight.js";
import { mentionExtension } from "./mention.js";
import { slashExtension } from "./slash.js";
import { DEFAULT_SLASH_ITEMS } from "./slash-items.js";
import { SuggestionMenu } from "./suggestion-menu.js";
import { createSuggestionStore } from "./suggestion-store.js";
import { createContext, use, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { useFilePicker } from "@kitora/upload/react";
import { Bold, CheckSquare, ChevronDown, Code, Code2, Columns3, Download, FileUp, Heading1, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, MoreHorizontal, Pilcrow, Quote, Redo2, RemoveFormatting, Rows3, Strikethrough, Table, Trash2, Underline, Undo2, Unlink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/rich-text/editor.tsx
/** The block types the "Text ▾" picker switches between. */
const RICH_TEXT_BLOCK_KINDS = [
	"paragraph",
	"h1",
	"h2",
	"h3"
];
const BLOCK_LABEL = {
	paragraph: "Text",
	h1: "Heading 1",
	h2: "Heading 2",
	h3: "Heading 3"
};
function blockOf(editor) {
	if (editor.isActive("heading", { level: 1 })) return "h1";
	if (editor.isActive("heading", { level: 2 })) return "h2";
	if (editor.isActive("heading", { level: 3 })) return "h3";
	return "paragraph";
}
function readSelection(editor) {
	const href = editor.getAttributes("link").href;
	const language = editor.getAttributes("codeBlock").language;
	const count = editor.storage.characterCount;
	return {
		bold: editor.isActive("bold"),
		italic: editor.isActive("italic"),
		underline: editor.isActive("underline"),
		strike: editor.isActive("strike"),
		code: editor.isActive("code"),
		link: editor.isActive("link"),
		href: typeof href === "string" ? href : "",
		block: blockOf(editor),
		bulletList: editor.isActive("bulletList"),
		orderedList: editor.isActive("orderedList"),
		taskList: editor.isActive("taskList"),
		quote: editor.isActive("blockquote"),
		codeBlock: editor.isActive("codeBlock"),
		codeLanguage: typeof language === "string" ? language : "",
		table: editor.isActive("table"),
		canUndo: editor.can().undo(),
		canRedo: editor.can().redo(),
		words: count.words(),
		characters: count.characters()
	};
}
/** Runs one keyboard-kit command on `editor`; the link command opens the prompt instead. */
function runCommand(editor, id, openLink) {
	const chain = editor.chain().focus();
	switch (id) {
		case "richText.bold":
			chain.toggleBold().run();
			return;
		case "richText.italic":
			chain.toggleItalic().run();
			return;
		case "richText.underline":
			chain.toggleUnderline().run();
			return;
		case "richText.strike":
			chain.toggleStrike().run();
			return;
		case "richText.code":
			chain.toggleCode().run();
			return;
		case "richText.link":
			openLink();
			return;
		case "richText.heading1":
			chain.toggleHeading({ level: 1 }).run();
			return;
		case "richText.heading2":
			chain.toggleHeading({ level: 2 }).run();
			return;
		case "richText.heading3":
			chain.toggleHeading({ level: 3 }).run();
			return;
		case "richText.paragraph":
			chain.setParagraph().run();
			return;
		case "richText.bulletList":
			chain.toggleBulletList().run();
			return;
		case "richText.orderedList":
			chain.toggleOrderedList().run();
			return;
		case "richText.taskList":
			chain.toggleTaskList().run();
			return;
		case "richText.quote":
			chain.toggleBlockquote().run();
			return;
		case "richText.codeBlock":
			chain.toggleCodeBlock().run();
			return;
		case "richText.clearFormat":
			chain.unsetAllMarks().clearNodes().run();
			return;
	}
}
/** The document in `type`. */
function serialise(editor, type) {
	return type === "markdown" ? editor.getMarkdown() : editor.getHTML();
}
/** Default placeholder: tells a new user the slash menu exists. */
const DEFAULT_PLACEHOLDER = "Write, or type '/' for commands…";
/** Rows and columns a toolbar-inserted table gets, header included. */
const NEW_TABLE_SIZE = 3;
const RichTextContext = /* @__PURE__ */ createContext(null);
/** The editor the enclosing `RichTextEditor.Root` provides. */
function useRichTextContext() {
	const context = use(RichTextContext);
	if (!context) throw new Error("editors: RichText parts must sit inside <RichTextEditor.Root>");
	return context;
}
/** The editor and its selection once both exist; parts that need them render nothing before. */
function useReady() {
	const controller = useRichTextContext();
	const { editor, state } = controller;
	return editor && state ? {
		...controller,
		editor,
		state
	} : null;
}
/** The Tiptap editor, the menus' stores, the keyboard commands and the outer box. Everything else is a child part. */
function RichTextRoot({ defaultContent, contentType = "html", value, onValueChange, onChange, onReady, placeholder = DEFAULT_PLACEHOLDER, editable = true, mentions, slashItems, uploadImage, linkPolicy = safeHref, label = "Document", className, children, ref }) {
	const root = useRef(null);
	const [prompt, setPrompt] = useState(null);
	const highlighter = useHighlighter();
	const latest = useRef({
		onChange,
		onValueChange,
		onReady,
		mentions,
		slashItems,
		uploadImage,
		linkPolicy,
		contentType,
		highlighter
	});
	latest.current = {
		onChange,
		onValueChange,
		onReady,
		mentions,
		slashItems,
		uploadImage,
		linkPolicy,
		contentType,
		highlighter
	};
	const [slashStore] = useState(() => createSuggestionStore());
	const [mentionStore] = useState(() => createSuggestionStore());
	const hasMentions = mentions !== void 0;
	const insertImages = useCallback(async (editor, files, at) => {
		const upload = latest.current.uploadImage ?? dataUrlUploader;
		for (const file of files) {
			const src = await upload(file);
			const chain = editor.chain().focus();
			(at === void 0 ? chain : chain.setTextSelection(at)).setImage({
				src,
				alt: file.name
			}).run();
		}
	}, []);
	const imagePicker = useFilePicker({
		accept: "image/*",
		onSelect: (accepted) => {
			if (editorRef.current && accepted.length > 0) insertImages(editorRef.current, accepted);
		}
	});
	const openImagePicker = imagePicker.open;
	const markdownPicker = useFilePicker({
		accept: ".md,.markdown,text/markdown,text/plain",
		multiple: false,
		onSelect: (accepted, rejected) => {
			const file = accepted[0] ?? rejected[0]?.file;
			if (file) importMarkdown(file);
		}
	});
	const extensions = useMemo(() => [
		StarterKit.configure({
			codeBlock: { defaultLanguage: "plaintext" },
			heading: { levels: [
				1,
				2,
				3
			] },
			link: {
				openOnClick: false,
				autolink: true,
				isAllowedUri: (url) => latest.current.linkPolicy(url) !== null
			}
		}),
		codeHighlightExtension(() => latest.current.highlighter),
		Placeholder.configure({ placeholder: () => placeholder }),
		TaskList,
		TaskItem.configure({ nested: true }),
		TableKit.configure({ table: { resizable: true } }),
		Image.configure({ allowBase64: true }),
		CharacterCount,
		Markdown,
		slashExtension(slashStore, () => latest.current.slashItems ?? DEFAULT_SLASH_ITEMS, () => ({
			promptImageUrl: () => setPrompt({
				kind: "image",
				draft: ""
			}),
			pickImageFile: openImagePicker
		})),
		...hasMentions ? [mentionExtension(mentionStore, () => latest.current.mentions ?? (() => []))] : []
	], [
		slashStore,
		mentionStore,
		hasMentions,
		placeholder,
		openImagePicker
	]);
	const initial = value ?? defaultContent ?? "";
	const editor = useEditor({
		extensions,
		content: initial,
		...typeof initial === "string" && contentType === "markdown" ? { contentType: "markdown" } : {},
		editable,
		immediatelyRender: false,
		editorProps: {
			attributes: {
				class: cn(PROSE_CLASS, "px-4 py-3"),
				role: "textbox",
				"aria-multiline": "true",
				"aria-label": label
			},
			handlePaste: (_view, event) => {
				const files = imageFiles(event.clipboardData?.files);
				if (files.length === 0 || !editorRef.current) return false;
				insertImages(editorRef.current, files);
				return true;
			},
			handleDrop: (view, event) => {
				const files = imageFiles(event.dataTransfer?.files);
				if (files.length === 0 || !editorRef.current) return false;
				const at = view.posAtCoords({
					left: event.clientX,
					top: event.clientY
				})?.pos;
				event.preventDefault();
				insertImages(editorRef.current, files, at);
				return true;
			}
		},
		onUpdate: ({ editor: current }) => {
			latest.current.onChange?.(current);
			latest.current.onValueChange?.(serialise(current, latest.current.contentType));
		},
		onCreate: ({ editor: current }) => latest.current.onReady?.(current)
	}, [extensions]);
	const editorRef = useRef(null);
	editorRef.current = editor;
	useEffect(() => {
		if (editor && !editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(codeHighlightKey, true));
	}, [editor, highlighter]);
	useEffect(() => {
		if (editor && editor.isEditable !== editable) editor.setEditable(editable);
	}, [editor, editable]);
	useEffect(() => {
		if (!editor || value === void 0) return;
		if (serialise(editor, contentType) !== value) editor.commands.setContent(value, {
			contentType,
			emitUpdate: false
		});
	}, [
		editor,
		value,
		contentType
	]);
	useImperativeHandle(ref, () => ({
		editor,
		getMarkdown: () => editor?.getMarkdown() ?? "",
		getHTML: () => editor?.getHTML() ?? "",
		getJSON: () => editor?.getJSON() ?? null,
		setMarkdown: (markdown) => editor?.commands.setContent(markdown, { contentType: "markdown" }),
		focus: () => editor?.commands.focus()
	}), [editor]);
	const openLink = useCallback(() => {
		const current = editorRef.current;
		if (!current) return;
		const href = current.getAttributes("link").href;
		setPrompt({
			kind: "link",
			draft: typeof href === "string" ? href : ""
		});
	}, []);
	const run = useCallback((id) => {
		if (editorRef.current) runCommand(editorRef.current, id, openLink);
	}, [openLink]);
	const keyboard = useEditorCommands(RICH_TEXT_COMMANDS, () => root.current, (id) => isRichTextCommand(id) ? run(id) : void 0);
	const state = useEditorState({
		editor,
		selector: ({ editor: current }) => current ? readSelection(current) : null
	}) ?? (editor ? readSelection(editor) : null);
	const importMarkdown = async (file) => {
		if (!editor) return;
		editor.commands.setContent(await file.text(), {
			contentType: "markdown",
			emitUpdate: true
		});
		editor.commands.focus("start");
	};
	const controller = {
		editor,
		state,
		keyboard,
		editable,
		label,
		linkPolicy,
		prompt,
		setPrompt,
		openLink,
		run,
		pickImageFile: imagePicker.open,
		pickMarkdownFile: markdownPicker.open,
		slashStore,
		mentionStore,
		hasMentions
	};
	return /* @__PURE__ */ jsx(RichTextContext, {
		value: controller,
		children: /* @__PURE__ */ jsxs("div", {
			ref: root,
			"data-editor": "rich-text",
			"data-ready": editor ? "" : void 0,
			"data-readonly": editable ? void 0 : "",
			className: cn(EDITOR_FRAME_CLASS, className),
			children: [
				children,
				/* @__PURE__ */ jsx("input", {
					...imagePicker.getInputProps(),
					ref: imagePicker.inputRef
				}),
				/* @__PURE__ */ jsx("input", {
					...markdownPicker.getInputProps(),
					ref: markdownPicker.inputRef
				})
			]
		})
	});
}
/** The formatting toolbar; a skeleton bar until the editor exists, nothing when read-only. */
function RichTextToolbar({ label = "Formatting", className, children }) {
	const { editor, state, editable } = useRichTextContext();
	if (!editable) return null;
	return /* @__PURE__ */ jsx(EditorToolbar, {
		label,
		className,
		children: editor && state ? children : /* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "h-6 w-full animate-pulse rounded bg-muted/60"
		})
	});
}
/** Undo (ProseMirror's history; the tooltip shows its key). */
function RichTextUndoButton({ className }) {
	const ready = useReady();
	const key = usePlatformKeyText(useRichTextContext().keyboard, "Mod+Z");
	if (!ready) return null;
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: "Undo",
		keyText: key,
		disabled: !ready.state.canUndo,
		onClick: () => ready.editor.chain().focus().undo().run(),
		className,
		children: /* @__PURE__ */ jsx(Undo2, { className: "size-3.5" })
	});
}
/** Redo. */
function RichTextRedoButton({ className }) {
	const ready = useReady();
	const key = usePlatformKeyText(useRichTextContext().keyboard, "Mod+Shift+Z");
	if (!ready) return null;
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: "Redo",
		keyText: key,
		disabled: !ready.state.canRedo,
		onClick: () => ready.editor.chain().focus().redo().run(),
		className,
		children: /* @__PURE__ */ jsx(Redo2, { className: "size-3.5" })
	});
}
/** The icon each command's button shows by default. */
const COMMAND_ICON = {
	"richText.bold": /* @__PURE__ */ jsx(Bold, { className: "size-3.5" }),
	"richText.italic": /* @__PURE__ */ jsx(Italic, { className: "size-3.5" }),
	"richText.underline": /* @__PURE__ */ jsx(Underline, { className: "size-3.5" }),
	"richText.strike": /* @__PURE__ */ jsx(Strikethrough, { className: "size-3.5" }),
	"richText.code": /* @__PURE__ */ jsx(Code, { className: "size-3.5" }),
	"richText.link": /* @__PURE__ */ jsx(Link2, { className: "size-3.5" }),
	"richText.heading1": /* @__PURE__ */ jsx(Heading1, { className: "size-3.5" }),
	"richText.heading2": /* @__PURE__ */ jsx(Heading2, { className: "size-3.5" }),
	"richText.heading3": /* @__PURE__ */ jsx(Heading3, { className: "size-3.5" }),
	"richText.paragraph": /* @__PURE__ */ jsx(Pilcrow, { className: "size-3.5" }),
	"richText.bulletList": /* @__PURE__ */ jsx(List, { className: "size-3.5" }),
	"richText.orderedList": /* @__PURE__ */ jsx(ListOrdered, { className: "size-3.5" }),
	"richText.taskList": /* @__PURE__ */ jsx(CheckSquare, { className: "size-3.5" }),
	"richText.quote": /* @__PURE__ */ jsx(Quote, { className: "size-3.5" }),
	"richText.codeBlock": /* @__PURE__ */ jsx(Code2, { className: "size-3.5" }),
	"richText.clearFormat": /* @__PURE__ */ jsx(RemoveFormatting, { className: "size-3.5" })
};
/** Whether a command's button shows as pressed for the selection. */
function pressedFor(id, state, linkPromptOpen) {
	switch (id) {
		case "richText.bold": return state.bold;
		case "richText.italic": return state.italic;
		case "richText.underline": return state.underline;
		case "richText.strike": return state.strike;
		case "richText.code": return state.code;
		case "richText.link": return state.link || linkPromptOpen;
		case "richText.heading1": return state.block === "h1";
		case "richText.heading2": return state.block === "h2";
		case "richText.heading3": return state.block === "h3";
		case "richText.paragraph": return;
		case "richText.bulletList": return state.bulletList;
		case "richText.orderedList": return state.orderedList;
		case "richText.taskList": return state.taskList;
		case "richText.quote": return state.quote;
		case "richText.codeBlock": return state.codeBlock;
		case "richText.clearFormat": return;
	}
}
/** A toolbar button for one keyboard-kit command: its title, its current key, its pressed state. */
function RichTextCommandButton({ command, icon, className }) {
	const controller = useRichTextContext();
	const key = useCommandKey(controller.keyboard, command);
	const { state, prompt, run } = controller;
	if (!state) return null;
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: RICH_TEXT_COMMANDS[command].title,
		keyText: key.text,
		pressed: pressedFor(command, state, prompt?.kind === "link"),
		"aria-keyshortcuts": key.aria,
		onClick: () => run(command),
		className,
		children: icon ?? COMMAND_ICON[command]
	});
}
/** Inserts a 3 × 3 table with a header row. */
function RichTextInsertTableButton({ className }) {
	const ready = useReady();
	if (!ready) return null;
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: "Insert table",
		pressed: ready.state.table,
		onClick: () => ready.editor.chain().focus().insertTable({
			rows: NEW_TABLE_SIZE,
			cols: NEW_TABLE_SIZE,
			withHeaderRow: true
		}).run(),
		className,
		children: /* @__PURE__ */ jsx(Table, { className: "size-3.5" })
	});
}
/** Opens the file picker; the image goes through the root's `uploadImage`. */
function RichTextInsertImageButton({ className }) {
	const { pickImageFile } = useRichTextContext();
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: "Insert image",
		onClick: pickImageFile,
		className,
		children: /* @__PURE__ */ jsx(ImagePlus, { className: "size-3.5" })
	});
}
/** The trigger look for toolbar menus (no mousedown guard: the menu needs it). */
const MENU_TRIGGER_CLASS = "inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-[12px] text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[popup-open]:bg-accent data-[popup-open]:text-foreground";
const BLOCK_ICON = {
	paragraph: /* @__PURE__ */ jsx(Pilcrow, { className: "size-3.5" }),
	h1: /* @__PURE__ */ jsx(Heading1, { className: "size-3.5" }),
	h2: /* @__PURE__ */ jsx(Heading2, { className: "size-3.5" }),
	h3: /* @__PURE__ */ jsx(Heading3, { className: "size-3.5" })
};
function isBlockKind(value) {
	return RICH_TEXT_BLOCK_KINDS.some((kind) => kind === value);
}
/** "Text ▾": turns the current block into a paragraph or a heading. */
function RichTextBlockPicker({ className }) {
	const ready = useReady();
	if (!ready) return null;
	const { editor, state } = ready;
	const set = (kind) => {
		const chain = editor.chain().focus();
		if (kind === "paragraph") chain.setParagraph().run();
		else chain.setHeading({ level: kind === "h1" ? 1 : kind === "h2" ? 2 : 3 }).run();
	};
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
		"data-roving-item": "",
		"aria-label": `Block type: ${BLOCK_LABEL[state.block]}`,
		className: cn(MENU_TRIGGER_CLASS, "w-[6.5rem] justify-between", className),
		children: [/* @__PURE__ */ jsx(TruncatedText, {
			className: "text-foreground",
			children: BLOCK_LABEL[state.block]
		}), /* @__PURE__ */ jsx(ChevronDown, { className: "size-3 opacity-60" })]
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		className: "w-44",
		finalFocus: () => editor.view.dom,
		children: /* @__PURE__ */ jsx(DropdownMenuRadioGroup, {
			value: state.block,
			onValueChange: (value) => isBlockKind(value) ? set(value) : void 0,
			children: RICH_TEXT_BLOCK_KINDS.map((kind) => /* @__PURE__ */ jsxs(DropdownMenuRadioItem, {
				value: kind,
				className: "text-[13px]",
				children: [BLOCK_ICON[kind], BLOCK_LABEL[kind]]
			}, kind))
		})
	})] });
}
/** "…": markdown import / download / copy, and clear. */
function RichTextMoreMenu({ className }) {
	const { editor, pickMarkdownFile } = useRichTextContext();
	if (!editor) return null;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(IconName, {
		label: "More",
		children: /* @__PURE__ */ jsx(DropdownMenuTrigger, {
			"data-roving-item": "",
			"aria-label": "More",
			className: cn(MENU_TRIGGER_CLASS, className),
			children: /* @__PURE__ */ jsx(MoreHorizontal, { className: "size-3.5" })
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		className: "w-48",
		finalFocus: () => editor.view.dom,
		children: [
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				className: "text-[13px]",
				onClick: pickMarkdownFile,
				children: [/* @__PURE__ */ jsx(FileUp, {}), "Import markdown…"]
			}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				className: "text-[13px]",
				onClick: () => downloadText(editor.getMarkdown(), "document.md", "text/markdown"),
				children: [/* @__PURE__ */ jsx(Download, {}), "Download as markdown"]
			}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				className: "text-[13px]",
				onClick: () => void navigator.clipboard?.writeText(editor.getMarkdown()),
				children: [/* @__PURE__ */ jsx(Code, {}), "Copy as markdown"]
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				className: "text-[13px]",
				variant: "destructive",
				onClick: () => editor.chain().focus().clearContent(true).run(),
				children: [/* @__PURE__ */ jsx(Trash2, {}), "Clear document"]
			})
		]
	})] });
}
/** The link / image URL prompt under the toolbar, while one is open. Enter applies, Esc cancels; an empty link removes it. */
function RichTextPromptBar({ className }) {
	const { editor, prompt, setPrompt, linkPolicy } = useRichTextContext();
	if (!editor || !prompt) return null;
	const { kind, draft } = prompt;
	const invalid = draft.trim() !== "" && linkPolicy(draft) === null;
	const apply = () => {
		const href = linkPolicy(draft);
		if (kind === "link") {
			if (href) editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
			else editor.chain().focus().extendMarkRange("link").unsetLink().run();
		} else if (href) editor.chain().focus().setImage({ src: href }).run();
		setPrompt(null);
	};
	const cancel = () => {
		setPrompt(null);
		editor.commands.focus();
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-prompt": kind,
		className: cn("flex items-center gap-1.5 border-b border-border bg-muted/30 px-2 py-1", className),
		children: [
			kind === "link" ? /* @__PURE__ */ jsx(Link2, { className: "size-3.5 text-muted-foreground" }) : /* @__PURE__ */ jsx(ImagePlus, { className: "size-3.5 text-muted-foreground" }),
			/* @__PURE__ */ jsx(Input, {
				autoFocus: true,
				"aria-label": kind === "link" ? "Link address" : "Image address",
				"aria-invalid": invalid || void 0,
				placeholder: kind === "link" ? "Paste or type a link (https://, mailto:, /path)" : "https://example.com/picture.png",
				value: draft,
				onChange: (event) => setPrompt({
					kind,
					draft: event.target.value
				}),
				onKeyDown: (event) => {
					if (event.key === "Enter") {
						event.preventDefault();
						apply();
					} else if (event.key === "Escape") {
						event.preventDefault();
						cancel();
					}
				},
				className: "h-6 min-w-0 flex-1 rounded px-2 text-[12px] md:text-[12px]"
			}),
			invalid ? /* @__PURE__ */ jsx("span", {
				className: "text-[11px] text-destructive",
				children: "Not a safe link"
			}) : null,
			/* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "xs",
				onClick: apply,
				disabled: invalid,
				children: kind === "link" && draft.trim() === "" ? "Remove" : "Apply"
			}),
			/* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "xs",
				variant: "ghost",
				onClick: cancel,
				children: "Cancel"
			})
		]
	});
}
/** Extra controls while the caret is in a table (rows, columns, merge) or a code block (language). */
function RichTextContextBar({ className }) {
	const ready = useReady();
	if (!ready || !ready.editable || !(ready.state.table || ready.state.codeBlock)) return null;
	const { editor, state } = ready;
	const chain = () => editor.chain().focus();
	if (state.codeBlock) {
		const current = isCodeLanguage(state.codeLanguage) ? state.codeLanguage : "plaintext";
		return /* @__PURE__ */ jsxs("div", {
			className: cn("flex h-7 items-center gap-1 border-b border-border bg-muted/30 px-2 text-[12px] text-muted-foreground", className),
			role: "group",
			"aria-label": "Code block",
			children: [
				/* @__PURE__ */ jsx(Code2, { className: "size-3.5" }),
				/* @__PURE__ */ jsx("span", { children: "Language" }),
				/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
					"aria-label": `Code language: ${LANGUAGE_INFO[current].label}`,
					className: MENU_TRIGGER_CLASS,
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-foreground",
						children: LANGUAGE_INFO[current].label
					}), /* @__PURE__ */ jsx(ChevronDown, { className: "size-3 opacity-60" })]
				}), /* @__PURE__ */ jsx(DropdownMenuContent, {
					className: "max-h-72 w-40",
					finalFocus: () => editor.view.dom,
					children: /* @__PURE__ */ jsx(DropdownMenuRadioGroup, {
						value: current,
						onValueChange: (value) => typeof value === "string" ? chain().updateAttributes("codeBlock", { language: value }).run() : void 0,
						children: CODE_LANGUAGES.map((language) => /* @__PURE__ */ jsx(DropdownMenuRadioItem, {
							value: language,
							className: "text-[13px]",
							children: LANGUAGE_INFO[language].label
						}, language))
					})
				})] })
			]
		});
	}
	const action = (label, run, icon) => /* @__PURE__ */ jsxs(Button, {
		type: "button",
		size: "xs",
		variant: "ghost",
		onMouseDown: (event) => event.preventDefault(),
		onClick: run,
		className: "font-normal text-muted-foreground hover:text-foreground",
		children: [icon, label]
	}, label);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-7 items-center gap-0.5 overflow-x-auto border-b border-border bg-muted/30 px-2 text-[12px] whitespace-nowrap text-muted-foreground", className),
		role: "group",
		"aria-label": "Table",
		children: [
			action("Row above", () => chain().addRowBefore().run(), /* @__PURE__ */ jsx(Rows3, { className: "size-3.5" })),
			action("Row below", () => chain().addRowAfter().run(), /* @__PURE__ */ jsx(Rows3, { className: "size-3.5" })),
			action("Column left", () => chain().addColumnBefore().run(), /* @__PURE__ */ jsx(Columns3, { className: "size-3.5" })),
			action("Column right", () => chain().addColumnAfter().run(), /* @__PURE__ */ jsx(Columns3, { className: "size-3.5" })),
			/* @__PURE__ */ jsx(ToolbarSeparator, {}),
			action("Header row", () => chain().toggleHeaderRow().run(), /* @__PURE__ */ jsx(Table, { className: "size-3.5" })),
			action("Merge / split", () => chain().mergeOrSplit().run(), /* @__PURE__ */ jsx(Table, { className: "size-3.5" })),
			/* @__PURE__ */ jsx(ToolbarSeparator, {}),
			action("Delete row", () => chain().deleteRow().run(), /* @__PURE__ */ jsx(Trash2, { className: "size-3.5" })),
			action("Delete column", () => chain().deleteColumn().run(), /* @__PURE__ */ jsx(Trash2, { className: "size-3.5" })),
			action("Delete table", () => chain().deleteTable().run(), /* @__PURE__ */ jsx(Trash2, { className: "size-3.5 text-destructive" }))
		]
	});
}
/** The scrolling document. A click on the empty area below the text puts the caret at the end. */
function RichTextContent({ minHeight = 160, maxHeight, className }) {
	const { editor } = useRichTextContext();
	return /* @__PURE__ */ jsx("div", {
		role: "presentation",
		className: cn("min-h-0 flex-1 overflow-y-auto", className),
		style: {
			minHeight,
			maxHeight
		},
		onClick: (event) => event.target === event.currentTarget ? editor?.commands.focus("end") : void 0,
		children: /* @__PURE__ */ jsx(EditorContent, { editor })
	});
}
/** The bubble menu over a text selection: marks, link, and turning the block into a heading. */
function RichTextBubbleMenu({ className }) {
	const { editor, editable, openLink } = useRichTextContext();
	if (!editor || !editable) return null;
	return /* @__PURE__ */ jsx(SelectionBubble, {
		editor,
		onLink: openLink,
		className
	});
}
function SelectionBubble({ editor, onLink, className }) {
	const state = useEditorState({
		editor,
		selector: ({ editor: current }) => current ? readSelection(current) : null
	}) ?? readSelection(editor);
	const mark = (label, active, run, icon) => /* @__PURE__ */ jsx(ToolbarButton, {
		label,
		pressed: active,
		onClick: run,
		children: icon
	});
	const chain = () => editor.chain().focus();
	return /* @__PURE__ */ jsxs(BubbleMenu, {
		editor,
		shouldShow: ({ editor: current, from, to }) => from !== to && !current.isActive("codeBlock") && !current.isActive("image") && current.view.hasFocus(),
		className: cn("z-40 flex items-center gap-0.5 rounded-lg border border-border bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] p-0.5 text-popover-foreground shadow-lg", className),
		children: [
			mark("Bold", state.bold, () => chain().toggleBold().run(), /* @__PURE__ */ jsx(Bold, { className: "size-3.5" })),
			mark("Italic", state.italic, () => chain().toggleItalic().run(), /* @__PURE__ */ jsx(Italic, { className: "size-3.5" })),
			mark("Underline", state.underline, () => chain().toggleUnderline().run(), /* @__PURE__ */ jsx(Underline, { className: "size-3.5" })),
			mark("Strikethrough", state.strike, () => chain().toggleStrike().run(), /* @__PURE__ */ jsx(Strikethrough, { className: "size-3.5" })),
			mark("Inline code", state.code, () => chain().toggleCode().run(), /* @__PURE__ */ jsx(Code, { className: "size-3.5" })),
			/* @__PURE__ */ jsx(ToolbarSeparator, {}),
			mark("Heading 2", state.block === "h2", () => chain().toggleHeading({ level: 2 }).run(), /* @__PURE__ */ jsx(Heading2, { className: "size-3.5" })),
			mark("Quote", state.quote, () => chain().toggleBlockquote().run(), /* @__PURE__ */ jsx(Quote, { className: "size-3.5" })),
			/* @__PURE__ */ jsx(ToolbarSeparator, {}),
			/* @__PURE__ */ jsx(ToolbarButton, {
				label: state.link ? "Edit link" : "Add link",
				pressed: state.link,
				onClick: onLink,
				children: /* @__PURE__ */ jsx(Link2, { className: "size-3.5" })
			}),
			state.link ? /* @__PURE__ */ jsx(ToolbarButton, {
				label: "Remove link",
				onClick: () => chain().extendMarkRange("link").unsetLink().run(),
				children: /* @__PURE__ */ jsx(Unlink, { className: "size-3.5" })
			}) : null
		]
	});
}
/** Words and characters; `children` replaces the content (a render slot). */
function RichTextStatusBar({ className, children }) {
	const { state } = useRichTextContext();
	if (!state) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn(EDITOR_STATUS_BAR_CLASS, className),
		"aria-live": "off",
		children: children ? children(state) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("span", { children: [state.words.toLocaleString(), " words"] }),
			/* @__PURE__ */ jsxs("span", { children: [state.characters.toLocaleString(), " characters"] }),
			/* @__PURE__ */ jsx("span", {
				className: "ms-auto",
				children: "Markdown ready"
			})
		] })
	});
}
/** The "/" menu; `renderItem` replaces a row's look. */
function RichTextSlashMenu({ className, renderItem }) {
	const { slashStore } = useRichTextContext();
	return /* @__PURE__ */ jsx(SuggestionMenu, {
		store: slashStore,
		label: "Insert block",
		itemKey: (item) => item.id,
		groupOf: (item) => item.group,
		empty: "No blocks match",
		className,
		renderItem: renderItem ?? ((item) => {
			const Icon = item.icon;
			return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
				className: "grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-muted-foreground",
				children: /* @__PURE__ */ jsx(Icon, { className: "size-3.5" })
			}), /* @__PURE__ */ jsxs("span", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "block font-medium",
					children: item.title
				}), item.description ? /* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "block text-[11px] text-muted-foreground",
					children: item.description
				}) : null]
			})] });
		})
	});
}
/** The "@" menu (nothing without a `mentions` source); `renderItem` replaces a row's look. */
function RichTextMentionMenu({ className, renderItem }) {
	const { mentionStore, hasMentions } = useRichTextContext();
	if (!hasMentions) return null;
	return /* @__PURE__ */ jsx(SuggestionMenu, {
		store: mentionStore,
		label: "Mention someone",
		itemKey: (item) => item.id,
		empty: "Nobody matches",
		className,
		renderItem: renderItem ?? ((item) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(MentionAvatar, { item }), /* @__PURE__ */ jsxs("span", {
			className: "min-w-0",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				className: "block font-medium",
				children: item.label
			}), item.description ? /* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				className: "block text-[11px] text-muted-foreground",
				children: item.description
			}) : null]
		})] }))
	});
}
/** A mention row's avatar: the picture, or initials on a tint. */
function MentionAvatar({ item }) {
	const initials = item.label.split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("");
	return /* @__PURE__ */ jsxs(Avatar, {
		size: "sm",
		"aria-hidden": true,
		children: [item.avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
			src: item.avatarUrl,
			alt: ""
		}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
			className: "bg-primary/15 text-[10px] font-semibold text-primary",
			children: initials
		})]
	});
}
/** The preset: a Tiptap rich-text editor with the kit's toolbar, menus and shortcuts, built only from the public parts. */
function RichTextEditorPreset({ toolbar = true, bubbleMenu = true, statusBar = true, toolbarEnd, minHeight, maxHeight, classNames, ...root }) {
	return /* @__PURE__ */ jsxs(RichTextRoot, {
		...root,
		children: [
			toolbar ? /* @__PURE__ */ jsxs(RichTextToolbar, {
				className: classNames?.toolbar,
				children: [
					/* @__PURE__ */ jsx(RichTextUndoButton, {}),
					/* @__PURE__ */ jsx(RichTextRedoButton, {}),
					/* @__PURE__ */ jsx(ToolbarSeparator, {}),
					/* @__PURE__ */ jsx(RichTextBlockPicker, {}),
					/* @__PURE__ */ jsx(ToolbarSeparator, {}),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.bold" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.italic" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.underline" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.strike" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.code" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.link" }),
					/* @__PURE__ */ jsx(ToolbarSeparator, {}),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.bulletList" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.orderedList" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.taskList" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.quote" }),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.codeBlock" }),
					/* @__PURE__ */ jsx(ToolbarSeparator, {}),
					/* @__PURE__ */ jsx(RichTextInsertTableButton, {}),
					/* @__PURE__ */ jsx(RichTextInsertImageButton, {}),
					/* @__PURE__ */ jsx(RichTextCommandButton, { command: "richText.clearFormat" }),
					/* @__PURE__ */ jsx(ToolbarSpacer, {}),
					toolbarEnd,
					/* @__PURE__ */ jsx(RichTextMoreMenu, {})
				]
			}) : null,
			/* @__PURE__ */ jsx(RichTextPromptBar, {}),
			/* @__PURE__ */ jsx(RichTextContextBar, {}),
			/* @__PURE__ */ jsx(RichTextContent, {
				minHeight,
				maxHeight,
				className: classNames?.content
			}),
			bubbleMenu ? /* @__PURE__ */ jsx(RichTextBubbleMenu, { className: classNames?.bubbleMenu }) : null,
			statusBar ? /* @__PURE__ */ jsx(RichTextStatusBar, { className: classNames?.statusBar }) : null,
			/* @__PURE__ */ jsx(RichTextSlashMenu, {}),
			/* @__PURE__ */ jsx(RichTextMentionMenu, {})
		]
	});
}
/** The preset under its established name, with every part as a static (`RichTextEditor.Root`, …). */
const RichTextEditor = /* @__PURE__ */ Object.assign(RichTextEditorPreset, {
	Root: RichTextRoot,
	Toolbar: RichTextToolbar,
	UndoButton: RichTextUndoButton,
	RedoButton: RichTextRedoButton,
	BlockPicker: RichTextBlockPicker,
	CommandButton: RichTextCommandButton,
	InsertTableButton: RichTextInsertTableButton,
	InsertImageButton: RichTextInsertImageButton,
	MoreMenu: RichTextMoreMenu,
	PromptBar: RichTextPromptBar,
	ContextBar: RichTextContextBar,
	Content: RichTextContent,
	BubbleMenu: RichTextBubbleMenu,
	StatusBar: RichTextStatusBar,
	SlashMenu: RichTextSlashMenu,
	MentionMenu: RichTextMentionMenu
});
//#endregion
export { RICH_TEXT_BLOCK_KINDS, RichTextBlockPicker, RichTextBubbleMenu, RichTextCommandButton, RichTextContent, RichTextContextBar, RichTextEditor, RichTextEditorPreset, RichTextInsertImageButton, RichTextInsertTableButton, RichTextMentionMenu, RichTextMoreMenu, RichTextPromptBar, RichTextRedoButton, RichTextRoot, RichTextSlashMenu, RichTextStatusBar, RichTextToolbar, RichTextUndoButton, useRichTextContext };
