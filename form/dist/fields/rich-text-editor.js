"use client";
import { isRichTextDoc } from "../core/catalog/rich-text.js";
import { useMessages } from "../react/messages.js";
import { rovingIndex } from "./roving.js";
import { RICH_TEXT_CONTENT_CLASS } from "./rich-text-model.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { ToolbarButton } from "@kitora/collections/ui";
import { Input } from "@kitora/ui/input";
import { Bold, Code, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, SquareCode, Strikethrough, Undo2 } from "lucide-react";
import { IconName } from "@kitora/ui/icon-name";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
//#region src/fields/rich-text-editor.tsx
/** Heading levels the toolbar offers (the document keeps h1 for the page title). */
const TOOLBAR_HEADINGS = [2, 3];
/** Toolbar state of an editor no one has touched yet (nothing active, no history). */
const IDLE_TOOLBAR = {
	bold: false,
	italic: false,
	strike: false,
	code: false,
	h2: false,
	h3: false,
	bullet: false,
	ordered: false,
	quote: false,
	codeBlock: false,
	link: false,
	href: "",
	canUndo: false,
	canRedo: false,
	empty: true
};
/** A JSON value from Tiptap's loosely typed attrs, dropping anything that is not JSON (functions, undefined). */
function toJson(v) {
	if (v === null || typeof v === "string" || typeof v === "boolean") return v;
	if (typeof v === "number") return Number.isFinite(v) ? v : void 0;
	if (Array.isArray(v)) return v.flatMap((x) => {
		const j = toJson(x);
		return j === void 0 ? [] : [j];
	});
	if (typeof v === "object") return jsonRecord(v);
}
function jsonRecord(o) {
	const out = {};
	for (const [k, x] of Object.entries(o)) {
		const j = toJson(x);
		if (j !== void 0) out[k] = j;
	}
	return out;
}
/** Tiptap's JSON (attrs typed `any`) → our strictly JSON-typed document node. */
function toNode(j) {
	const node = { type: j.type ?? "text" };
	if (j.attrs) node.attrs = jsonRecord(j.attrs);
	if (j.content) node.content = j.content.map(toNode);
	if (typeof j.text === "string") node.text = j.text;
	if (j.marks) node.marks = j.marks.map((m) => m.attrs ? {
		type: m.type,
		attrs: jsonRecord(m.attrs)
	} : { type: m.type });
	return node;
}
/** What the editor currently holds, in the field's stored format; `null` for an empty document (so `required` sees it as empty). */
function readValue(editor, format) {
	if (editor.isEmpty) return null;
	if (format === "html") return editor.getHTML();
	return {
		...toNode(editor.getJSON()),
		type: "doc"
	};
}
/** Tiptap content for a stored value (`null`/missing → an empty document). */
function contentOf(value) {
	if (isRichTextDoc(value)) return value;
	return typeof value === "string" ? value : null;
}
/** Same stored value? Documents compare by content (a reset hands an equal but new object). */
function sameValue(a, b) {
	if (a === b) return true;
	return JSON.stringify(a) === JSON.stringify(b);
}
/**
* The rich-text toolbar's compact look (24px icon buttons, accent when pressed) over collections'
* `ToolbarButton`, whose own look is 28px with a primary tint; `cn` (tailwind-merge) lets these win,
* so the editor reads the same as before the move to the shared button.
*/
const EDITOR_BUTTON_CLASS = "size-6 min-w-6 rounded px-0 text-muted-foreground focus-visible:ring-ring aria-[pressed=true]:bg-accent aria-[pressed=true]:text-foreground";
/** A mousedown on a toolbar button would blur the editor first and drop its selection. */
const keepSelection = (e) => e.preventDefault();
/** The editor plus its toolbar. Default export so `React.lazy` can load it. */
function RichTextEditor({ id, labelledBy, describedBy, invalid, value, format, editable, placeholder, toolbarLabel, onChange, onBlur, onFocus }) {
	const msg = useMessages();
	const emitted = useRef(value);
	const handlers = useRef({
		onChange,
		onBlur,
		onFocus,
		format
	});
	handlers.current = {
		onChange,
		onBlur,
		onFocus,
		format
	};
	const editor = useEditor({
		extensions: [StarterKit.configure({
			heading: { levels: [...TOOLBAR_HEADINGS] },
			link: {
				openOnClick: false,
				autolink: true
			}
		})],
		content: contentOf(value),
		editable,
		immediatelyRender: false,
		onUpdate: ({ editor: ed }) => {
			const next = readValue(ed, handlers.current.format);
			emitted.current = next;
			handlers.current.onChange(next);
		},
		onBlur: () => handlers.current.onBlur(),
		onFocus: () => handlers.current.onFocus()
	});
	useEffect(() => {
		if (!editor) return;
		const attributes = {
			id,
			role: "textbox",
			"aria-multiline": "true",
			"aria-labelledby": labelledBy,
			class: cn(RICH_TEXT_CONTENT_CLASS, "min-h-24 px-2 py-1.5 outline-none")
		};
		if (describedBy) attributes["aria-describedby"] = describedBy;
		if (invalid) attributes["aria-invalid"] = "true";
		if (!editable) attributes["aria-readonly"] = "true";
		editor.setOptions({ editorProps: { attributes } });
	}, [
		editor,
		id,
		labelledBy,
		describedBy,
		invalid,
		editable
	]);
	useEffect(() => {
		if (editor && editor.isEditable !== editable) editor.setEditable(editable, false);
	}, [editor, editable]);
	useEffect(() => {
		if (!editor || sameValue(value, emitted.current)) return;
		emitted.current = value;
		editor.commands.setContent(contentOf(value), { emitUpdate: false });
	}, [editor, value]);
	const state = useEditorState({
		editor,
		selector: ({ editor: ed }) => ed ? {
			bold: ed.isActive("bold"),
			italic: ed.isActive("italic"),
			strike: ed.isActive("strike"),
			code: ed.isActive("code"),
			h2: ed.isActive("heading", { level: 2 }),
			h3: ed.isActive("heading", { level: 3 }),
			bullet: ed.isActive("bulletList"),
			ordered: ed.isActive("orderedList"),
			quote: ed.isActive("blockquote"),
			codeBlock: ed.isActive("codeBlock"),
			link: ed.isActive("link"),
			href: typeof ed.getAttributes("link").href === "string" ? String(ed.getAttributes("link").href) : "",
			canUndo: ed.can().undo(),
			canRedo: ed.can().redo(),
			empty: ed.isEmpty
		} : null
	}) ?? (editor ? {
		...IDLE_TOOLBAR,
		empty: editor.isEmpty
	} : null);
	const [linkDraft, setLinkDraft] = useState(null);
	const toolbar = useRef(null);
	const [active, setActive] = useState(0);
	const onToolbarKey = (e) => {
		const items = [...toolbar.current?.querySelectorAll("[data-roving-item]") ?? []];
		const current = items.findIndex((b) => b === document.activeElement);
		const next = rovingIndex(e.key, current < 0 ? active : current, items.length, (i) => items[i].disabled);
		if (next === null) return;
		e.preventDefault();
		setActive(next);
		items[next].focus();
	};
	useEffect(() => {
		[...toolbar.current?.querySelectorAll("[data-roving-item]") ?? []].forEach((b, i) => b.setAttribute("tabindex", i === active ? "0" : "-1"));
	});
	if (!editor || !state) return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: "h-[7.75rem] w-full animate-pulse rounded-lg bg-muted",
		"data-rich-text-loading": "editor"
	});
	const chain = () => editor.chain().focus();
	const applyLink = () => {
		const href = (linkDraft ?? "").trim();
		if (href) chain().extendMarkRange("link").setLink({ href }).run();
		else chain().extendMarkRange("link").unsetLink().run();
		setLinkDraft(null);
	};
	const toolbarGroups = [
		[
			{
				key: "bold",
				label: msg.t("richText.bold"),
				icon: /* @__PURE__ */ jsx(Bold, { className: "size-3.5" }),
				pressed: state.bold,
				run: () => chain().toggleBold().run()
			},
			{
				key: "italic",
				label: msg.t("richText.italic"),
				icon: /* @__PURE__ */ jsx(Italic, { className: "size-3.5" }),
				pressed: state.italic,
				run: () => chain().toggleItalic().run()
			},
			{
				key: "strike",
				label: msg.t("richText.strike"),
				icon: /* @__PURE__ */ jsx(Strikethrough, { className: "size-3.5" }),
				pressed: state.strike,
				run: () => chain().toggleStrike().run()
			},
			{
				key: "code",
				label: msg.t("richText.code"),
				icon: /* @__PURE__ */ jsx(Code, { className: "size-3.5" }),
				pressed: state.code,
				run: () => chain().toggleCode().run()
			}
		],
		[
			{
				key: "h2",
				label: msg.t("richText.h2"),
				icon: /* @__PURE__ */ jsx(Heading2, { className: "size-3.5" }),
				pressed: state.h2,
				run: () => chain().toggleHeading({ level: 2 }).run()
			},
			{
				key: "h3",
				label: msg.t("richText.h3"),
				icon: /* @__PURE__ */ jsx(Heading3, { className: "size-3.5" }),
				pressed: state.h3,
				run: () => chain().toggleHeading({ level: 3 }).run()
			},
			{
				key: "bullet",
				label: msg.t("richText.bulletList"),
				icon: /* @__PURE__ */ jsx(List, { className: "size-3.5" }),
				pressed: state.bullet,
				run: () => chain().toggleBulletList().run()
			},
			{
				key: "ordered",
				label: msg.t("richText.orderedList"),
				icon: /* @__PURE__ */ jsx(ListOrdered, { className: "size-3.5" }),
				pressed: state.ordered,
				run: () => chain().toggleOrderedList().run()
			},
			{
				key: "quote",
				label: msg.t("richText.quote"),
				icon: /* @__PURE__ */ jsx(Quote, { className: "size-3.5" }),
				pressed: state.quote,
				run: () => chain().toggleBlockquote().run()
			},
			{
				key: "codeBlock",
				label: msg.t("richText.codeBlock"),
				icon: /* @__PURE__ */ jsx(SquareCode, { className: "size-3.5" }),
				pressed: state.codeBlock,
				run: () => chain().toggleCodeBlock().run()
			},
			{
				key: "link",
				label: msg.t("richText.link"),
				icon: /* @__PURE__ */ jsx(Link2, { className: "size-3.5" }),
				pressed: state.link || linkDraft !== null,
				run: () => setLinkDraft(linkDraft === null ? state.href : null)
			}
		],
		[{
			key: "undo",
			label: msg.t("richText.undo"),
			icon: /* @__PURE__ */ jsx(Undo2, { className: "size-3.5" }),
			disabled: !state.canUndo,
			run: () => chain().undo().run()
		}, {
			key: "redo",
			label: msg.t("richText.redo"),
			icon: /* @__PURE__ */ jsx(Redo2, { className: "size-3.5" }),
			disabled: !state.canRedo,
			run: () => chain().redo().run()
		}]
	];
	return /* @__PURE__ */ jsxs("div", {
		className: cn("w-full rounded-[var(--dk-textarea-radius,calc(var(--radius)*0.75))] border border-input bg-transparent text-[13px] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30", invalid && "border-destructive focus-within:ring-destructive/20", !editable && "bg-muted/40"),
		children: [
			editable ? /* @__PURE__ */ jsx("div", {
				ref: toolbar,
				role: "toolbar",
				"aria-label": toolbarLabel,
				"aria-controls": id,
				tabIndex: -1,
				onKeyDown: onToolbarKey,
				className: "flex flex-wrap items-center gap-0.5 border-b border-input px-1 py-0.5",
				children: toolbarGroups.flatMap((group, g) => [...g > 0 ? [/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "mx-0.5 h-4 w-px bg-border"
				}, `divider-${group[0].key}`)] : [], ...group.map((a) => /* @__PURE__ */ jsx(IconName, {
					label: a.label,
					children: /* @__PURE__ */ jsx(ToolbarButton, {
						tabIndex: -1,
						"aria-label": a.label,
						"aria-pressed": a.pressed,
						disabled: a.disabled,
						onMouseDown: keepSelection,
						onClick: a.run,
						className: EDITOR_BUTTON_CLASS,
						children: a.icon
					})
				}, a.key))])
			}) : null,
			editable && linkDraft !== null ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1 border-b border-input px-1.5 py-1",
				children: [/* @__PURE__ */ jsx(Input, {
					autoFocus: true,
					"aria-label": msg.t("richText.linkAddress"),
					placeholder: msg.t("richText.linkPlaceholder"),
					value: linkDraft,
					className: "h-6 flex-1 text-xs",
					onChange: (e) => setLinkDraft(e.target.value),
					onKeyDown: (e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							applyLink();
						} else if (e.key === "Escape") {
							e.preventDefault();
							setLinkDraft(null);
							editor.commands.focus();
						}
					}
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: applyLink,
					className: "h-6 rounded px-2 text-xs font-medium hover:bg-accent",
					children: msg.t(linkDraft.trim() ? "action.apply" : "action.remove")
				})]
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: "relative",
				children: [state.empty && placeholder && editable ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "pointer-events-none absolute top-1.5 start-2 text-muted-foreground",
					children: placeholder
				}) : null, /* @__PURE__ */ jsx(EditorContent, { editor })]
			})
		]
	});
}
//#endregion
export { RichTextEditor as default };
