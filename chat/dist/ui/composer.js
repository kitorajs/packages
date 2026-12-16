"use client";
import { filterMentionCandidates, insertMention, mentionQueryAt, toggleMark } from "../core/markup.js";
import { autoGrow, resetGrow } from "../dom/textarea.js";
import { useControllable } from "../react/controllable.js";
import { useChatShortcuts } from "../react/shortcuts.js";
import { AttachmentList, ChatAvatar } from "./parts.js";
import { useId, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Bold, Code, Italic, Paperclip, SendHorizontal, Strikethrough } from "lucide-react";
import { FileTrigger } from "@kitora/upload/ui";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/composer.tsx
/** Composer grows to at most this many pixels before it scrolls. */
const COMPOSER_MAX_HEIGHT_PX = 160;
const MARKS = [
	{
		mark: "bold",
		label: "Bold",
		keys: "Mod+B",
		icon: Bold
	},
	{
		mark: "italic",
		label: "Italic",
		keys: "Mod+I",
		icon: Italic
	},
	{
		mark: "strike",
		label: "Strikethrough",
		keys: "Mod+Shift+X",
		icon: Strikethrough
	},
	{
		mark: "code",
		label: "Code",
		keys: "Mod+E",
		icon: Code
	}
];
let attachmentSeq = 0;
/** The message composer: auto-growing text box with `@` mentions, formatting marks, attachments, and Enter to send. */
function Composer({ onSend, users = [], placeholder = "Message", initialText = "", value, onValueChange, onTypingChange, onEditLast, onCancel, allowAttachments = true, showToolbar = true, submitLabel = "Send", autoFocus, className, classNames, compact }) {
	const [text, setText] = useControllable({
		value,
		defaultValue: initialText,
		onChange: onValueChange
	});
	const [attachments, setAttachments] = useState([]);
	const [mention, setMention] = useState(null);
	const [active, setActive] = useState(0);
	const ref = useRef(null);
	const rootRef = useRef(null);
	const caretPlaced = useRef(false);
	const listId = useId();
	const candidates = mention ? filterMentionCandidates(users, mention.query) : [];
	const canSend = text.trim().length > 0 || attachments.length > 0;
	const grow = (el) => autoGrow(el, 160);
	const change = (next, caret) => {
		setText(next);
		setMention(mentionQueryAt(next, caret));
		setActive(0);
		onTypingChange?.(next.trim().length > 0);
	};
	const restoreSelection = (start, end) => {
		requestAnimationFrame(() => {
			const el = ref.current;
			if (!el) return;
			el.focus();
			el.setSelectionRange(start, end);
			grow(el);
		});
	};
	const applyMark = (mark) => {
		const el = ref.current;
		if (!el) return;
		const r = toggleMark(text, el.selectionStart, el.selectionEnd, mark);
		change(r.text, r.end);
		restoreSelection(r.start, r.end);
	};
	const pickMention = (user) => {
		const el = ref.current;
		if (!el || !mention) return;
		const r = insertMention(text, mention.start, el.selectionStart, user.handle);
		change(r.text, r.caret);
		setMention(null);
		restoreSelection(r.caret, r.caret);
	};
	const submit = () => {
		if (!canSend) return;
		onSend(text.trim(), attachments);
		setText("");
		setAttachments([]);
		setMention(null);
		onTypingChange?.(false);
		if (ref.current) {
			resetGrow(ref.current);
			ref.current.focus();
		}
	};
	useChatShortcuts("composer", MARKS.map(({ mark, label, keys }) => ({
		key: keys,
		id: mark,
		title: label,
		run: () => applyMark(mark)
	})), { scopeRef: rootRef });
	const onKeyDown = (e) => {
		if (mention && candidates.length > 0) {
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				e.preventDefault();
				setActive((i) => (i + (e.key === "ArrowDown" ? 1 : candidates.length - 1)) % candidates.length);
				return;
			}
			if (e.key === "Enter" || e.key === "Tab") {
				e.preventDefault();
				const u = candidates[active];
				if (u) pickMention(u);
				return;
			}
			if (e.key === "Escape") {
				e.preventDefault();
				setMention(null);
				return;
			}
		}
		if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
			e.preventDefault();
			submit();
			return;
		}
		if (e.key === "ArrowUp" && text.length === 0 && onEditLast) {
			e.preventDefault();
			onEditLast();
			return;
		}
		if (e.key === "Escape" && onCancel) {
			e.preventDefault();
			onCancel();
		}
	};
	const addFiles = (files) => {
		if (!files) return;
		const next = [...files].map((f) => ({
			id: `att_${attachmentSeq++}`,
			name: f.name,
			size: f.size,
			mime: f.type || "application/octet-stream",
			url: f.type.startsWith("image/") ? URL.createObjectURL(f) : void 0
		}));
		setAttachments((a) => [...a, ...next]);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: rootRef,
		"data-can-send": canSend ? "" : void 0,
		"data-mentioning": mention && candidates.length > 0 ? "" : void 0,
		className: cn("relative rounded-lg border bg-background shadow-xs focus-within:border-border-strong focus-within:ring-2 focus-within:ring-ring/20", classNames?.root, className),
		onDragOver: allowAttachments ? (e) => e.preventDefault() : void 0,
		onDrop: allowAttachments ? (e) => {
			e.preventDefault();
			addFiles(e.dataTransfer.files);
		} : void 0,
		children: [
			mention && candidates.length > 0 ? /* @__PURE__ */ jsx("ul", {
				id: listId,
				role: "listbox",
				"aria-label": "Mention someone",
				className: cn("absolute bottom-full start-2 z-20 mb-1 w-60 overflow-hidden rounded-md border bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 text-[13px] text-popover-foreground shadow-md", classNames?.mentions),
				children: candidates.map((u, i) => /* @__PURE__ */ jsxs("li", {
					id: `${listId}-${u.id}`,
					role: "option",
					"aria-selected": i === active,
					onMouseDown: (e) => {
						e.preventDefault();
						pickMention(u);
					},
					onMouseEnter: () => setActive(i),
					className: cn("flex h-7 cursor-pointer items-center gap-2 rounded px-1.5", i === active && "bg-muted"),
					children: [
						/* @__PURE__ */ jsx(ChatAvatar, {
							user: u,
							size: 18,
							presence: true
						}),
						/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							className: "font-medium",
							children: u.name
						}),
						/* @__PURE__ */ jsxs(TruncatedText, {
							measure: "rest",
							className: "text-xs text-muted-foreground",
							children: ["@", u.handle]
						})
					]
				}, u.id))
			}) : null,
			attachments.length > 0 ? /* @__PURE__ */ jsx("div", {
				className: "px-2 pt-2",
				children: /* @__PURE__ */ jsx(AttachmentList, {
					attachments,
					onRemove: (id) => setAttachments((a) => a.filter((x) => x.id !== id))
				})
			}) : null,
			/* @__PURE__ */ jsx("textarea", {
				ref,
				autoFocus,
				onFocus: (e) => {
					if (!autoFocus || caretPlaced.current) return;
					caretPlaced.current = true;
					e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length);
				},
				value: text,
				rows: 1,
				"aria-label": placeholder,
				"aria-autocomplete": "list",
				"aria-controls": mention && candidates.length > 0 ? listId : void 0,
				"aria-activedescendant": mention && candidates[active] ? `${listId}-${candidates[active].id}` : void 0,
				placeholder,
				onChange: (e) => {
					change(e.target.value, e.target.selectionStart);
					grow(e.target);
				},
				onKeyDown,
				onBlur: () => setMention(null),
				className: cn("block w-full resize-none bg-transparent px-2.5 text-[13px] leading-5 outline-none placeholder:text-muted-foreground", compact ? "py-1.5" : "py-2", classNames?.textarea),
				style: { maxHeight: 160 }
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex h-8 items-center gap-0.5 px-1.5 pb-1", classNames?.toolbar),
				children: [
					showToolbar ? MARKS.map(({ mark, label, keys, icon: Icon }) => /* @__PURE__ */ jsx(IconName, {
						label: `${label} (${keys})`,
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": label,
							onMouseDown: (e) => e.preventDefault(),
							onClick: () => applyMark(mark),
							className: "grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
							children: /* @__PURE__ */ jsx(Icon, { className: "size-3.5" })
						})
					}, mark)) : null,
					allowAttachments ? /* @__PURE__ */ jsx(Fragment$1, { children: /* @__PURE__ */ jsx(FileTrigger, {
						onSelect: (accepted) => addFiles(accepted),
						children: /* @__PURE__ */ jsx(IconName, {
							label: "Attach files",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-label": "Attach files",
								className: "grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
								children: /* @__PURE__ */ jsx(Paperclip, { className: "size-3.5" })
							})
						})
					}) }) : null,
					/* @__PURE__ */ jsxs("span", {
						className: "ms-auto hidden text-[11px] text-muted-foreground sm:inline",
						children: [
							/* @__PURE__ */ jsx("kbd", {
								className: "font-sans",
								children: "Enter"
							}),
							" to ",
							submitLabel.toLowerCase(),
							" · ",
							/* @__PURE__ */ jsx("kbd", {
								className: "font-sans",
								children: "Shift+Enter"
							}),
							" new line"
						]
					}),
					onCancel ? /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						className: "ms-2 h-6 rounded px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground",
						children: "Cancel"
					}) : null,
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: submit,
						disabled: !canSend,
						"aria-label": submitLabel,
						className: cn("ms-1 inline-flex h-6 items-center gap-1 rounded px-2 text-xs font-medium transition-colors", canSend ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-muted-foreground", classNames?.send),
						children: submitLabel === "Send" ? /* @__PURE__ */ jsx(SendHorizontal, { className: "size-3.5" }) : submitLabel
					})
				]
			})
		]
	});
}
//#endregion
export { COMPOSER_MAX_HEIGHT_PX, Composer };
