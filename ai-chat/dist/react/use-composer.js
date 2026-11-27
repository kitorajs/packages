"use client";
import { applyCommand, matchCommands, rejectAttachment, slashQuery } from "../core/composer.js";
import { autosizeTextarea, objectUrlAttachments } from "../dom/index.js";
import { useChatContext } from "./chat.js";
import { useControllable } from "./use-controllable.js";
import { useFileDrop } from "./use-file-drop.js";
import { useCallback, useId, useRef, useState } from "react";
import { useFilePicker } from "@kitora/upload/react";
//#region src/react/use-composer.ts
/** Tallest the textarea grows before it scrolls, px. */
const COMPOSER_MAX_HEIGHT_PX = 220;
/** A message that names a command: `/name rest…`. */
const NAMED_COMMAND = /^\/([\w-]+)\s*([\s\S]*)$/;
const NO_COMMANDS = [];
const NO_FILES = [];
/** The composer's logic for the nearest chat: draft text, slash commands, attachments, Enter to send, Stop while streaming. The styled `Composer` parts run on it. */
function useComposer(options = {}) {
	const { commands = NO_COMMANDS, onCommand, allowFiles = true, attachmentRules, attachmentAdapter = objectUrlAttachments, onReject, onSubmit, maxHeightPx = 220 } = options;
	const { store, state } = useChatContext();
	const [text, setText] = useControllable(options.value, options.defaultValue ?? "", options.onValueChange);
	const [files, setFiles, latestFiles] = useControllable(options.files, options.defaultFiles ?? NO_FILES, options.onFilesChange);
	const [caret, setCaret] = useState(0);
	const [active, setActive] = useState(0);
	const [menuClosed, setMenuClosed] = useState(false);
	const [inputElement, setInputElement] = useState(null);
	const textarea = useRef(null);
	/** Files accepted but still in the adapter (an upload), so the count rule sees them. */
	const pending = useRef(0);
	const listId = useId();
	const streaming = state.status === "streaming";
	const query = commands.length > 0 && !menuClosed ? slashQuery(text, caret) : null;
	const matches = query === null ? NO_COMMANDS : matchCommands(commands, query);
	const menuOpen = matches.length > 0;
	const activeIndex = Math.min(active, Math.max(0, matches.length - 1));
	const optionId = (i) => `${listId}-${i}`;
	const picker = useFilePicker({
		accept: attachmentRules?.accept?.join(","),
		onSelect: (accepted, rejected) => void addFiles([...accepted, ...rejected.map((r) => r.file)])
	});
	const pickerChange = picker.getInputProps().onChange;
	const addFiles = async (list) => {
		const accepted = [];
		for (const file of Array.from(list)) {
			const reason = rejectAttachment(file, latestFiles().length + pending.current + accepted.length, attachmentRules);
			if (reason) onReject?.(reason);
			else accepted.push(file);
		}
		if (accepted.length === 0) return;
		pending.current += accepted.length;
		const settled = await Promise.allSettled(accepted.map((f) => attachmentAdapter.fromFile(f)));
		pending.current -= accepted.length;
		const added = [];
		for (const r of settled) if (r.status === "fulfilled") added.push(r.value);
		else onReject?.(r.reason instanceof Error ? r.reason.message : String(r.reason));
		if (added.length > 0) setFiles([...latestFiles(), ...added]);
	};
	const removeFile = (id) => {
		const gone = latestFiles().find((a) => a.id === id);
		if (gone) attachmentAdapter.release?.(gone);
		setFiles(latestFiles().filter((a) => a.id !== id));
	};
	const pick = (command) => {
		const next = applyCommand(text, command);
		setText(next);
		setActive(0);
		setMenuClosed(true);
		requestAnimationFrame(() => {
			const el = textarea.current;
			if (!el) return;
			el.focus();
			el.setSelectionRange(next.length, next.length);
			setCaret(next.length);
		});
	};
	const submit = () => {
		const trimmed = text.trim();
		if (streaming || !trimmed && files.length === 0) return;
		const named = NAMED_COMMAND.exec(trimmed);
		const command = named ? commands.find((c) => c.name === named[1]) : void 0;
		if (command && onCommand?.(command, named?.[2] ?? "")) {
			setText("");
			return;
		}
		const input = {
			text: trimmed,
			attachments: files
		};
		if (onSubmit) onSubmit(input);
		else store.send(input);
		setText("");
		setFiles(NO_FILES);
		setMenuClosed(false);
		requestAnimationFrame(() => {
			if (textarea.current) autosizeTextarea(textarea.current, maxHeightPx);
		});
	};
	const stop = () => store.stop();
	const maxHeight = useRef(maxHeightPx);
	maxHeight.current = maxHeightPx;
	const inputRef = useCallback((el) => {
		textarea.current = el;
		setInputElement(el);
		if (el) autosizeTextarea(el, maxHeight.current);
	}, []);
	const fileDrop = useFileDrop((dropped) => void addFiles(dropped), { enabled: allowFiles });
	const onKeyDown = (e) => {
		if (e.nativeEvent.isComposing || e.defaultPrevented) return;
		if (menuOpen) {
			if (e.key === "Enter" || e.key === "Tab") {
				const command = matches[activeIndex];
				if (command) {
					e.preventDefault();
					pick(command);
					return;
				}
			}
			if (e.key === "Escape") {
				e.preventDefault();
				setMenuClosed(true);
				return;
			}
		}
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			submit();
		} else if (e.key === "Escape" && streaming) {
			e.preventDefault();
			stop();
		}
	};
	const hasCommands = commands.length > 0;
	return {
		text,
		setText,
		files,
		addFiles,
		removeFile,
		allowFiles,
		attachmentRules,
		streaming,
		canSend: !streaming && (text.trim() !== "" || files.length > 0),
		inputElement,
		submit,
		stop,
		openFilePicker: picker.open,
		menu: {
			open: menuOpen,
			matches,
			activeIndex,
			listId,
			optionId,
			setActive,
			pick,
			close: () => setMenuClosed(true)
		},
		inputProps: {
			ref: inputRef,
			value: text,
			onChange: (e) => {
				setText(e.target.value);
				setCaret(e.target.selectionStart);
				setActive(0);
				setMenuClosed(false);
				autosizeTextarea(e.target, maxHeightPx);
			},
			onKeyDown,
			onPaste: (e) => {
				if (!allowFiles || e.clipboardData.files.length === 0) return;
				e.preventDefault();
				addFiles(e.clipboardData.files);
			},
			onSelect: (e) => setCaret(e.currentTarget.selectionStart),
			role: hasCommands ? "combobox" : void 0,
			"aria-autocomplete": hasCommands ? "list" : void 0,
			"aria-expanded": hasCommands ? menuOpen : void 0,
			"aria-controls": menuOpen ? listId : void 0
		},
		fileDrop,
		fileInputProps: {
			ref: (el) => {
				picker.inputRef.current = el;
			},
			type: "file",
			multiple: true,
			hidden: true,
			tabIndex: -1,
			"aria-hidden": true,
			accept: attachmentRules?.accept?.join(","),
			onChange: (e) => pickerChange(e)
		}
	};
}
//#endregion
export { COMPOSER_MAX_HEIGHT_PX, useComposer };
