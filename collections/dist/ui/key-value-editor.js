"use client";
import { isEmptyRow, looksLikeEnv, parseEnv } from "../core/key-value.js";
import { runKeyTable } from "../react/keys.js";
import { pasteEnvAt, useKeyValueEditor } from "../react/key-value.js";
import { cn } from "./styles.js";
import { PlusIcon, XIcon } from "./parts.js";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { SortableList } from "@kitora/dnd";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/key-value-editor.tsx
/** The default (English) messages. */
const DEFAULT_KEY_VALUE_MESSAGES = {
	keyPlaceholder: "KEY",
	valuePlaceholder: "value",
	keyLabel: (n) => `Key ${n}`,
	valueLabel: (n) => `Value ${n}`,
	remove: (label) => `Remove ${label}`,
	rowLabel: (key, n) => key.trim() === "" ? `row ${n}` : key,
	duplicate: (key) => `Duplicate key “${key.trim()}”`,
	add: "Add",
	empty: "No entries yet.",
	paste: "Paste .env",
	pastePlaceholder: "KEY=value\nOTHER=\"quoted value\"\n# comments are ignored",
	pasteImport: "Add pairs",
	pasteCancel: "Cancel"
};
const RootCtx = /* @__PURE__ */ createContext(null);
const RowCtx = /* @__PURE__ */ createContext(null);
function useRootCtx(part) {
	const ctx = useContext(RootCtx);
	if (ctx === null) throw new Error(`KeyValueEditor.${part} must be inside <KeyValueEditor.Root>.`);
	return ctx;
}
function useRowCtx(part) {
	const ctx = useContext(RowCtx);
	if (ctx === null) throw new Error(`KeyValueEditor.${part} must be inside a row (<KeyValueEditor.Rows> renders one per pair).`);
	return ctx;
}
/** The hook state and the current row, for parts written by the app. */
function useKeyValueEditorContext() {
	const root = useRootCtx("context");
	const row = useContext(RowCtx);
	return {
		editor: root.editor,
		row: row?.row ?? null,
		index: row?.index ?? -1
	};
}
/** The state and the labelled group of a `KeyValueEditor`; every other part goes inside it. */
function Root({ label, emptyValue = "", messages, disabled = false, splitOnPaste = true, className, classNames = {}, children, ...options }) {
	const editor = useKeyValueEditor({
		...options,
		emptyValue
	});
	const baseId = useId();
	const [focusRequest, setFocusRequest] = useState(null);
	const clearFocusRequest = useCallback(() => setFocusRequest(null), []);
	const merged = useMemo(() => ({
		...DEFAULT_KEY_VALUE_MESSAGES,
		...messages
	}), [messages]);
	const ctx = useMemo(() => ({
		editor,
		messages: merged,
		classNames,
		disabled,
		splitOnPaste,
		label,
		baseId,
		focusKey: setFocusRequest,
		focusRequest,
		clearFocusRequest
	}), [
		editor,
		merged,
		classNames,
		disabled,
		splitOnPaste,
		label,
		baseId,
		focusRequest,
		clearFocusRequest
	]);
	return /* @__PURE__ */ jsx(RootCtx.Provider, {
		value: ctx,
		children: /* @__PURE__ */ jsx("div", {
			role: "group",
			"aria-label": label,
			"data-disabled": disabled || void 0,
			"data-invalid": editor.duplicates.size > 0 || void 0,
			className: cn("flex flex-col gap-1.5 text-[13px]", className, classNames.root),
			children: typeof children === "function" ? children(editor) : children
		})
	});
}
/** The rows of a `KeyValueEditor`, one per pair; sortable by drag or keyboard unless `sortable` is false. */
function Rows({ sortable = true, className, children }) {
	const { editor, messages, classNames, disabled, label, baseId } = useRootCtx("Rows");
	const render = (row, index, isDragging) => {
		const duplicate = editor.isDuplicate(row.id);
		const value = {
			row,
			index,
			last: index === editor.rows.length - 1,
			duplicate,
			messageId: `${baseId}-msg-${row.id}`
		};
		return /* @__PURE__ */ jsx(RowCtx.Provider, {
			value,
			children: children ? children(row, {
				index,
				isDragging,
				duplicate
			}) : /* @__PURE__ */ jsx(Row, {})
		});
	};
	if (editor.rows.length === 0) return /* @__PURE__ */ jsx("p", {
		className: cn("px-0.5 text-[12px] text-muted-foreground", className, classNames.rows),
		children: messages.empty
	});
	if (!sortable || disabled) return /* @__PURE__ */ jsx("ul", {
		"aria-label": label,
		className: cn("flex flex-col gap-1", className, classNames.rows),
		children: editor.rows.map((row, index) => /* @__PURE__ */ jsx("li", {
			"data-item": row.id,
			className: cn("flex items-start", classNames.item),
			children: render(row, index, false)
		}, row.id))
	});
	return /* @__PURE__ */ jsx(SortableList, {
		label,
		items: editor.rows,
		getId: (row) => row.id,
		onItemsChange: (rows) => editor.setRows(rows),
		handle: true,
		itemLabel: (row) => messages.rowLabel(row.key, editor.rows.indexOf(row) + 1),
		renderItem: (row, state) => render(row, state.index, state.isDragging),
		className: cn("gap-1 rounded-none border-0 bg-transparent p-0", className, classNames.rows),
		itemClassName: cn("min-h-0 items-start gap-0.5 rounded-md border-0 bg-transparent px-0", classNames.item)
	});
}
/** One row's layout in a `KeyValueEditor`; Key, Value, Remove and Message go inside it. */
function Row({ className, children }) {
	const { classNames } = useRootCtx("Row");
	const { row, duplicate } = useRowCtx("Row");
	return /* @__PURE__ */ jsx("div", {
		"data-row": row.id,
		"data-duplicate": duplicate || void 0,
		className: cn("flex min-w-0 flex-1 flex-wrap items-center gap-1", className, classNames.row),
		children: children ?? /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx(Key, {}),
			/* @__PURE__ */ jsx(Value, {}),
			/* @__PURE__ */ jsx(Remove, {}),
			/* @__PURE__ */ jsx(Message, {})
		] })
	});
}
const INPUT_CLASS = "h-7 min-w-0 flex-1 px-2 text-[13px] md:text-[13px]";
/** The key input of a `KeyValueEditor` row; a pasted `.env` block splits into rows. */
function Key({ className, placeholder }) {
	const { editor, messages, classNames, disabled, splitOnPaste, focusRequest, clearFocusRequest, focusKey } = useRootCtx("Key");
	const { row, index, duplicate, messageId } = useRowCtx("Key");
	const ref = useRef(null);
	useEffect(() => {
		if (focusRequest !== row.id) return;
		ref.current?.focus();
		clearFocusRequest();
	}, [
		focusRequest,
		row.id,
		clearFocusRequest
	]);
	const onPaste = (event) => {
		if (!splitOnPaste) return;
		const text = event.clipboardData.getData("text");
		if (!looksLikeEnv(text) || parseEnv(text).length === 0) return;
		event.preventDefault();
		const lastId = pasteEnvAt(editor, row.id, text).at(-1);
		if (lastId !== void 0) focusKey(lastId);
	};
	return /* @__PURE__ */ jsx(Input, {
		ref,
		value: row.key,
		disabled,
		placeholder: placeholder ?? messages.keyPlaceholder,
		"aria-label": messages.keyLabel(index + 1),
		"aria-invalid": duplicate || void 0,
		"aria-describedby": duplicate ? messageId : void 0,
		autoComplete: "off",
		spellCheck: false,
		"data-part": "key",
		onChange: (event) => editor.update(row.id, { key: event.target.value }),
		onPaste,
		className: cn(INPUT_CLASS, "font-mono", className, classNames.key)
	});
}
/** The value input of a `KeyValueEditor` row, or any control through `render`; Enter on the last row adds a row. */
function Value({ className, placeholder, render }) {
	const { editor, messages, classNames, disabled, focusKey } = useRootCtx("Value");
	const { row, index, last } = useRowCtx("Value");
	const setValue = useCallback((value) => editor.update(row.id, { value }), [editor, row.id]);
	const onKeyDown = (event) => {
		runKeyTable(event, [{
			keys: "Enter",
			when: last && !event.nativeEvent.isComposing,
			run: () => focusKey(editor.add())
		}, {
			keys: "Enter",
			when: !last && !event.nativeEvent.isComposing,
			run: () => {
				const next = editor.rows[index + 1];
				if (next) focusKey(next.id);
			}
		}]);
	};
	const inputProps = {
		"aria-label": messages.valueLabel(index + 1),
		disabled,
		"data-part": "value",
		onKeyDown
	};
	if (render) return /* @__PURE__ */ jsx(Fragment$1, { children: render({
		value: row.value,
		setValue,
		row,
		index,
		disabled,
		inputProps
	}) });
	return /* @__PURE__ */ jsx(Input, {
		...inputProps,
		value: row.value,
		placeholder: placeholder ?? messages.valuePlaceholder,
		autoComplete: "off",
		spellCheck: false,
		onChange: (event) => setValue(event.target.value),
		className: cn(INPUT_CLASS, className, classNames.value)
	});
}
/** The remove button of a `KeyValueEditor` row; focus moves to a neighbouring row. */
function Remove({ className, children }) {
	const { editor, messages, classNames, disabled, focusKey } = useRootCtx("Remove");
	const { row, index } = useRowCtx("Remove");
	const name = messages.remove(messages.rowLabel(row.key, index + 1));
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-sm",
		disabled,
		"aria-label": name,
		title: name,
		"data-part": "remove",
		onClick: () => {
			const neighbour = editor.rows[index + 1] ?? editor.rows[index - 1];
			editor.remove(row.id);
			if (neighbour) focusKey(neighbour.id);
		},
		className: cn("text-muted-foreground hover:text-foreground", className, classNames.remove),
		children: children ?? /* @__PURE__ */ jsx(XIcon, {})
	});
}
/** The duplicate-key message of a `KeyValueEditor` row; renders only on a clash. */
function Message({ className }) {
	const { messages, classNames } = useRootCtx("Message");
	const { row, duplicate, messageId } = useRowCtx("Message");
	if (!duplicate) return null;
	return /* @__PURE__ */ jsx("p", {
		id: messageId,
		"data-part": "message",
		className: cn("basis-full px-0.5 text-[11px] text-destructive", className, classNames.message),
		children: messages.duplicate(row.key)
	});
}
/** The add button of a `KeyValueEditor`: adds a row and focuses its key. */
function Add({ className, children }) {
	const { editor, messages, classNames, disabled, focusKey } = useRootCtx("Add");
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "outline",
		size: "xs",
		disabled,
		"data-part": "add",
		onClick: () => focusKey(editor.add()),
		className: cn("self-start", className, classNames.add),
		children: children ?? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(PlusIcon, {}), messages.add] })
	});
}
/** The paste panel of a `KeyValueEditor`: a button that opens a textarea for a `.env` block and adds its pairs. */
function Paste({ className, mode = "append" }) {
	const { editor, messages, classNames, disabled, baseId } = useRootCtx("Paste");
	const [open, setOpen] = useState(false);
	const [text, setText] = useState("");
	const areaRef = useRef(null);
	useEffect(() => {
		if (open) areaRef.current?.focus();
	}, [open]);
	const close = () => {
		setOpen(false);
		setText("");
	};
	const pairs = parseEnv(text);
	const apply = () => {
		if (mode === "replace") editor.replace(pairs);
		else {
			for (const row of editor.rows) if (isEmptyRow(row)) editor.remove(row.id);
			editor.insert(pairs);
		}
		close();
	};
	if (!open) return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "xs",
		disabled,
		"data-part": "paste",
		"aria-expanded": false,
		onClick: () => setOpen(true),
		className: cn("self-start text-muted-foreground", className, classNames.paste),
		children: messages.paste
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "paste",
		className: cn("flex basis-full flex-col gap-1", className, classNames.paste),
		children: [/* @__PURE__ */ jsx(Textarea, {
			ref: areaRef,
			id: `${baseId}-paste`,
			"aria-label": messages.paste,
			value: text,
			rows: 4,
			spellCheck: false,
			placeholder: messages.pastePlaceholder,
			onChange: (event) => setText(event.target.value),
			onKeyDown: (event) => runKeyTable(event, [{
				keys: "Escape",
				run: close
			}, {
				keys: "Mod+Enter",
				when: pairs.length > 0,
				run: apply
			}]),
			className: "min-h-20 font-mono text-[12px] md:text-[12px]"
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			children: [/* @__PURE__ */ jsxs(Button, {
				type: "button",
				size: "xs",
				disabled: pairs.length === 0,
				onClick: apply,
				children: [messages.pasteImport, pairs.length > 0 ? /* @__PURE__ */ jsxs("span", {
					className: "tabular-nums opacity-70",
					children: [
						"(",
						pairs.length,
						")"
					]
				}) : null]
			}), /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				size: "xs",
				onClick: close,
				children: messages.pasteCancel
			})]
		})]
	});
}
/** The ready-made editor, built only from the public parts above. */
function KeyValueEditorPreset({ sortable = true, paste = false, renderValue, ...root }) {
	return /* @__PURE__ */ jsxs(Root, {
		...root,
		children: [/* @__PURE__ */ jsx(Rows, {
			sortable,
			children: () => /* @__PURE__ */ jsxs(Row, { children: [
				/* @__PURE__ */ jsx(Key, {}),
				/* @__PURE__ */ jsx(Value, { render: renderValue }),
				/* @__PURE__ */ jsx(Remove, {}),
				/* @__PURE__ */ jsx(Message, {})
			] })
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-start gap-1",
			children: [/* @__PURE__ */ jsx(Add, {}), paste ? /* @__PURE__ */ jsx(Paste, {}) : null]
		})]
	});
}
/** See the file header. */
const KeyValueEditor = /* @__PURE__ */ Object.assign(KeyValueEditorPreset, {
	Root,
	Rows,
	Row,
	Key,
	Value,
	Remove,
	Message,
	Add,
	Paste
});
//#endregion
export { DEFAULT_KEY_VALUE_MESSAGES, KeyValueEditor, Add as KeyValueEditorAdd, Key as KeyValueEditorKey, Message as KeyValueEditorMessage, Paste as KeyValueEditorPaste, Remove as KeyValueEditorRemove, Root as KeyValueEditorRoot, Row as KeyValueEditorRow, Rows as KeyValueEditorRows, Value as KeyValueEditorValue, useKeyValueEditorContext };
