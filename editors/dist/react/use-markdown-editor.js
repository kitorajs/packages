"use client";
import { MARKDOWN_COMMANDS, isMarkdownCommand } from "../core/commands.js";
import { continueList, indentLines, insertText, textStats } from "../core/text-edits.js";
import { caretPosition, markdownEdit, nextMarkdownView, tabIndents } from "../core/markdown-edits.js";
import { applyTextEdit, syncScrollRatio, textareaState } from "../dom/textarea.js";
import { useEditorCommands } from "./keyboard.js";
import { useControllable } from "./controllable.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/use-markdown-editor.ts
/** The markdown editor's state and behaviour, for any markup. */
function useMarkdownEditor({ value: controlledValue, defaultValue = "", onChange, view: controlledView, defaultView = "split", onViewChange, uploadImage } = {}) {
	const [value, setValue] = useControllable(controlledValue, defaultValue, onChange);
	const [view, setView] = useControllable(controlledView, defaultView, onViewChange);
	const [caret, setCaret] = useState(0);
	const rootRef = useRef(null);
	const textareaRef = useRef(null);
	const previewRef = useRef(null);
	const latest = useRef({
		view,
		setView,
		uploadImage
	});
	latest.current = {
		view,
		setView,
		uploadImage
	};
	const edit = useCallback((make) => {
		const element = textareaRef.current;
		if (element) applyTextEdit(element, make(textareaState(element)));
	}, []);
	const run = useCallback((id) => {
		if (id === "markdown.togglePreview") {
			latest.current.setView(nextMarkdownView(latest.current.view));
			return;
		}
		const element = textareaRef.current;
		if (!element) return;
		const next = markdownEdit(id, textareaState(element));
		if (next) applyTextEdit(element, next);
	}, []);
	const keyboard = useEditorCommands(MARKDOWN_COMMANDS, () => rootRef.current, (id) => isMarkdownCommand(id) ? run(id) : void 0);
	const shownView = useRef(view);
	useEffect(() => {
		const was = shownView.current;
		shownView.current = view;
		if (was === "preview" && view !== "preview" && document.activeElement === document.body) textareaRef.current?.focus();
	}, [view]);
	const onKeyDown = (event) => {
		const element = event.currentTarget;
		if (event.key === "Enter" && !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.nativeEvent.isComposing) {
			const next = continueList(textareaState(element));
			if (next) {
				event.preventDefault();
				applyTextEdit(element, next);
			}
			return;
		}
		if (event.key === "Tab" && !event.altKey && !event.metaKey && !event.ctrlKey) {
			const state = textareaState(element);
			if (tabIndents(state)) {
				event.preventDefault();
				applyTextEdit(element, indentLines(state, event.shiftKey));
			}
		}
	};
	const onPaste = (event) => {
		const upload = latest.current.uploadImage;
		const files = [...event.clipboardData.files].filter((file) => file.type.startsWith("image/"));
		if (!upload || files.length === 0) return;
		event.preventDefault();
		const element = event.currentTarget;
		(async () => {
			for (const file of files) {
				const url = await upload(file);
				applyTextEdit(element, insertText(textareaState(element), `![${file.name}](${url})`));
			}
		})();
	};
	const onScroll = () => {
		const source = textareaRef.current;
		const target = previewRef.current;
		if (source && target && latest.current.view === "split") syncScrollRatio(source, target);
	};
	return {
		value,
		setValue,
		view,
		setView,
		keyboard,
		run,
		edit,
		rootRef,
		textareaRef,
		previewRef,
		position: caretPosition(value, caret),
		stats: textStats(value),
		textareaProps: {
			value,
			onChange: (event) => {
				setValue(event.target.value);
				setCaret(event.target.selectionStart);
			},
			onSelect: (event) => setCaret(event.currentTarget.selectionStart),
			onKeyDown,
			onPaste,
			onScroll
		}
	};
}
//#endregion
export { useMarkdownEditor };
