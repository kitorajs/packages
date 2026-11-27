"use client";
import "../core/virtual.js";
import { ansiSpansToString, ansiStyleCss } from "../core/ansi.js";
import { createTerminalBuffer, createTerminalInputState, terminalInputReducer } from "../core/terminal.js";
import { copyText } from "../dom/clipboard.js";
import { useVirtualRows } from "./use-virtual-rows.js";
import { createContext, memo, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { useStickToBottom } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/terminal.tsx
/** Default row height in px; matches the ui preset's 12.5px mono text with a 1.45 line height. */
const TERMINAL_ROW_HEIGHT = 18;
/** Cursor blink half-period in ms (xterm's default). */
const TERMINAL_CURSOR_BLINK_MS = 530;
/** Creates a terminal controller: the buffer, the input line and the actions the parts call. Pass it to `TerminalView.Root` to drive the view from outside. */
function useTerminal(options = {}) {
	const { session, onSubmit, onComplete } = options;
	const [buffer] = useState(() => {
		const b = options.buffer ?? createTerminalBuffer({ scrollback: options.scrollback });
		if (options.initialOutput) b.write(options.initialOutput);
		return b;
	});
	useSyncExternalStore(buffer.subscribe, () => buffer.version, () => buffer.version);
	const lines = buffer.lines;
	const [input, dispatch] = useReducer(terminalInputReducer, options.history, (h) => createTerminalInputState(h ?? []));
	const inputRef = useRef(null);
	const historyLimit = options.historyLimit ?? 500;
	const localEcho = session?.localEcho ?? true;
	const inputEnabled = options.input ?? (session !== void 0 || onSubmit !== void 0);
	const copier = options.copy ?? copyText;
	const latest = useRef({
		input,
		session,
		onSubmit,
		onComplete,
		localEcho,
		historyLimit,
		copier
	});
	useLayoutEffect(() => {
		latest.current = {
			input,
			session,
			onSubmit,
			onComplete,
			localEcho,
			historyLimit,
			copier
		};
	});
	useEffect(() => {
		if (!session) return void 0;
		return session.subscribe((chunk) => buffer.write(chunk));
	}, [session, buffer]);
	const write = useCallback((text) => buffer.write(text), [buffer]);
	const clear = useCallback(() => buffer.clear(true), [buffer]);
	const focus = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);
	const resize = useCallback((cols, rows) => latest.current.session?.resize?.(cols, rows), []);
	const copy = useCallback((text) => void latest.current.copier(text), []);
	const submit = useCallback(() => {
		const { input: cur, session: s, onSubmit: cb, localEcho: echo, historyLimit: limit } = latest.current;
		if (echo) buffer.write(`${cur.value}\n`);
		dispatch({
			type: "submit",
			historyLimit: limit
		});
		s?.write(`${cur.value}\n`);
		cb?.(cur.value);
	}, [buffer]);
	const interrupt = useCallback(() => {
		const { input: cur, session: s, localEcho: echo } = latest.current;
		if (echo) buffer.write(`${cur.value}\u001b[2m^C\u001b[0m\n`);
		dispatch({ type: "reset" });
		s?.interrupt?.();
	}, [buffer]);
	const complete = useCallback(async () => {
		const { input: cur, session: s, onComplete: own } = latest.current;
		const fn = own ?? s?.complete?.bind(s);
		if (!fn) return;
		const result = await fn(cur.value, cur.cursor);
		if (latest.current.input.value !== cur.value) return;
		if (result.candidates && result.candidates.length > 1) {
			const promptLine = buffer.lines[buffer.lines.length - 1];
			const prompt = promptLine ? ansiSpansToString(promptLine.spans) : "";
			buffer.write(`${cur.value}\n${result.candidates.join("  ")}\n${prompt}`);
		}
		if (result.value !== void 0) dispatch({
			type: "set",
			value: result.value
		});
	}, [buffer]);
	return useMemo(() => ({
		buffer,
		lines,
		input,
		inputEnabled,
		localEcho,
		dispatch,
		write,
		clear,
		submit,
		interrupt,
		complete,
		focus,
		copy,
		resize,
		inputRef
	}), [
		buffer,
		lines,
		input,
		inputEnabled,
		localEcho,
		write,
		clear,
		submit,
		interrupt,
		complete,
		focus,
		copy,
		resize
	]);
}
const TerminalContext = /* @__PURE__ */ createContext(null);
/** The nearest `TerminalView.Root`'s state; throws outside one so a misplaced part fails loudly. */
function useTerminalContext() {
	const ctx = useContext(TerminalContext);
	if (!ctx) throw new Error("TerminalView parts must be rendered inside <TerminalView.Root>.");
	return ctx;
}
/** True when the document has a non-empty text selection (the user is selecting to copy). */
function hasSelection() {
	const sel = typeof window === "undefined" ? null : window.getSelection();
	return sel !== null && !sel.isCollapsed && sel.toString() !== "";
}
/** Root of the headless terminal: holds the controller, follow-tail and focus state the other parts read, and focuses the input on click. */
function Root({ terminal: given, session, scrollback, initialOutput, history, historyLimit, input, onSubmit, onComplete, buffer, copy, rowHeight = 18, cursorBlink = true, following: followingProp, defaultFollowing = true, onFollowingChange, children, onMouseUp, onKeyDown, ...rest }) {
	const own = useTerminal(given ? {} : {
		session,
		scrollback,
		initialOutput,
		history,
		historyLimit,
		input,
		onSubmit,
		onComplete,
		buffer,
		copy
	});
	const terminal = given ?? own;
	const [focused, setFocused] = useState(false);
	const [ownFollowing, setOwnFollowing] = useState(defaultFollowing);
	const following = followingProp ?? ownFollowing;
	const onFollowingChangeRef = useRef(onFollowingChange);
	useLayoutEffect(() => {
		onFollowingChangeRef.current = onFollowingChange;
	});
	const setFollowing = useCallback((next) => {
		setOwnFollowing(next);
		onFollowingChangeRef.current?.(next);
	}, []);
	const viewportRef = useRef(null);
	const followRef = useRef(following);
	const toBottomRef = useRef(null);
	useLayoutEffect(() => {
		followRef.current = following;
	}, [following]);
	const scrollToBottom = useCallback(() => {
		const toBottom = toBottomRef.current;
		if (toBottom) toBottom();
		else {
			followRef.current = true;
			setFollowing(true);
		}
	}, [setFollowing]);
	const value = useMemo(() => ({
		terminal,
		rowHeight,
		focused,
		setFocused,
		following,
		setFollowing,
		blink: cursorBlink,
		scrollToBottom,
		viewportRef,
		followRef,
		toBottomRef
	}), [
		terminal,
		rowHeight,
		focused,
		following,
		setFollowing,
		cursorBlink,
		scrollToBottom
	]);
	return /* @__PURE__ */ jsx(TerminalContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			role: "group",
			"aria-roledescription": "terminal",
			tabIndex: -1,
			"data-terminal-root": "",
			"data-focused": focused || void 0,
			"data-following": following || void 0,
			"data-input": terminal.inputEnabled || void 0,
			...rest,
			onMouseUp: (e) => {
				onMouseUp?.(e);
				if (!e.defaultPrevented && terminal.inputEnabled && !hasSelection()) terminal.focus();
			},
			onKeyDown: (e) => {
				onKeyDown?.(e);
				if (e.defaultPrevented || e.target === terminal.inputRef.current || !terminal.inputEnabled) return;
				if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) terminal.focus();
			},
			children
		})
	});
}
/** Measure the width of one character cell in `el`'s font. */
function measureCell(el) {
	const probe = document.createElement("span");
	probe.textContent = "0".repeat(20);
	probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
	el.appendChild(probe);
	const w = probe.getBoundingClientRect().width / 20;
	probe.remove();
	return w > 0 ? w : 8;
}
/** The scrolling area of the terminal: renders only the visible lines, follows the newest output and reports its size in character cells. */
function Viewport({ children, overscan, contentClassName, ...rest }) {
	const { terminal, rowHeight, following, setFollowing, viewportRef, followRef, toBottomRef } = useTerminalContext();
	const { lines, input, resize } = terminal;
	const virtual = useVirtualRows({
		count: lines.length,
		rowHeight,
		overscan
	});
	const { element, ref: virtualRef } = virtual;
	useLayoutEffect(() => {
		viewportRef.current = element;
	}, [element, viewportRef]);
	const { scrollerRef, contentRef, toBottom } = useStickToBottom({
		threshold: 4,
		stuck: following,
		onStuckChange: (next) => {
			followRef.current = next;
			setFollowing(next);
		},
		preserveOnPrepend: false
	});
	const setScroller = useCallback((node) => {
		virtualRef(node);
		scrollerRef.current = node;
	}, [virtualRef, scrollerRef]);
	useLayoutEffect(() => {
		toBottomRef.current = () => toBottom();
		return () => {
			toBottomRef.current = null;
		};
	}, [toBottom, toBottomRef]);
	useLayoutEffect(() => {
		if (element && following) element.scrollTop = element.scrollHeight;
	}, [
		element,
		lines,
		input.value,
		following
	]);
	useEffect(() => {
		if (!element || typeof ResizeObserver === "undefined") return void 0;
		let last = "";
		const observer = new ResizeObserver(() => {
			const cell = measureCell(element);
			const cols = Math.max(1, Math.floor(element.clientWidth / cell));
			const rows = Math.max(1, Math.floor(element.clientHeight / rowHeight));
			const key = `${cols}x${rows}`;
			if (key !== last) {
				last = key;
				resize(cols, rows);
			}
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [
		element,
		resize,
		rowHeight
	]);
	const render = children ?? ((line, info) => /* @__PURE__ */ jsx(Line, {
		line,
		isLast: info.isLast
	}));
	const rows = [];
	for (let i = virtual.start; i < virtual.end; i++) {
		const line = lines[i];
		if (line) rows.push(/* @__PURE__ */ jsx("div", {
			"data-terminal-row": "",
			children: render(line, {
				index: i,
				isLast: i === lines.length - 1
			})
		}, line.id));
	}
	return /* @__PURE__ */ jsx("div", {
		ref: setScroller,
		role: "log",
		"aria-live": "off",
		"aria-label": "Terminal output",
		"data-terminal-viewport": "",
		"data-following": following || void 0,
		tabIndex: 0,
		...rest,
		style: {
			overflow: "auto",
			position: "relative",
			...rest.style
		},
		children: /* @__PURE__ */ jsx("div", {
			ref: contentRef,
			className: contentClassName,
			style: {
				height: virtual.totalHeight,
				position: "relative",
				minWidth: "100%",
				width: "max-content",
				boxSizing: "content-box"
			},
			children: /* @__PURE__ */ jsx("div", {
				style: { transform: `translateY(${virtual.offsetTop}px)` },
				children: rows
			})
		})
	});
}
function LineImpl({ line, isLast = false, renderSpan, prompt, style, ...rest }) {
	const { terminal, rowHeight } = useTerminalContext();
	return /* @__PURE__ */ jsxs("div", {
		"data-terminal-line": "",
		"data-last": isLast || void 0,
		...rest,
		style: {
			height: rowHeight,
			lineHeight: `${rowHeight}px`,
			whiteSpace: "pre",
			...style
		},
		children: [
			line.spans.map((span, i) => renderSpan ? renderSpan(span, i) : /* @__PURE__ */ jsx(Span, { span }, i)),
			isLast && terminal.inputEnabled ? prompt ?? /* @__PURE__ */ jsx(Prompt, {}) : null,
			line.spans.length === 0 && !(isLast && terminal.inputEnabled) ? "​" : null
		]
	});
}
/** One line. Memoised on the line object, so 100k untouched lines never re-render. */
const Line = /* @__PURE__ */ memo(LineImpl);
/** One styled run of text inside a terminal line, coloured from its ANSI style. */
function Span({ span, style, ...rest }) {
	const css = ansiStyleCss(span.style);
	const fill = css?.backgroundColor ? {
		display: "inline-block",
		height: "100%",
		verticalAlign: "top"
	} : void 0;
	return /* @__PURE__ */ jsx("span", {
		"data-terminal-span": "",
		...rest,
		style: css || style ? {
			...css,
			...fill,
			...style
		} : void 0,
		children: span.text
	});
}
/** The line being typed, with the cursor at the caret. */
function Prompt({ prefix, ...rest }) {
	const { terminal } = useTerminalContext();
	const { value, cursor } = terminal.input;
	return /* @__PURE__ */ jsxs("span", {
		"data-terminal-prompt": "",
		...rest,
		children: [
			prefix,
			/* @__PURE__ */ jsx("span", {
				"data-terminal-input-text": "",
				children: value.slice(0, cursor)
			}),
			/* @__PURE__ */ jsx(Cursor, { char: value[cursor] }),
			/* @__PURE__ */ jsx("span", {
				"data-terminal-input-text": "",
				children: value.slice(cursor + 1)
			})
		]
	});
}
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** The block cursor. `data-on` toggles while focused and blinking; `data-focused` lets an unfocused terminal draw a hollow one. */
function Cursor({ char, ...rest }) {
	const { focused, blink, terminal } = useTerminalContext();
	const [on, setOn] = useState(true);
	const { value, cursor } = terminal.input;
	useEffect(() => {
		setOn(true);
		if (!focused || !blink || prefersReducedMotion()) return void 0;
		const id = setInterval(() => setOn((v) => !v), 530);
		return () => clearInterval(id);
	}, [
		focused,
		blink,
		value,
		cursor
	]);
	return /* @__PURE__ */ jsx("span", {
		"data-terminal-cursor": "",
		"data-on": on || void 0,
		"data-focused": focused || void 0,
		"aria-hidden": "true",
		...rest,
		children: char ?? " "
	});
}
/**
* The hidden native input that owns the keyboard (and IME, paste, mobile keyboards). It is
* visually hidden but focusable; the visible text is drawn by `Prompt`. Keys: Enter submit, ↑/↓
* history, Tab complete, Ctrl+C interrupt (or copy when text is selected), Ctrl+L clear.
*/
function Input({ onKeyDown, onFocus, onBlur, style, ...rest }) {
	const { terminal, setFocused } = useTerminalContext();
	const { input, dispatch, inputRef } = terminal;
	useLayoutEffect(() => {
		const el = inputRef.current;
		if (el && el.selectionStart !== input.cursor) el.setSelectionRange(input.cursor, input.cursor);
	}, [
		input.cursor,
		input.value,
		inputRef
	]);
	if (!terminal.inputEnabled) return null;
	const sync = (el) => dispatch({
		type: "set",
		value: el.value,
		cursor: el.selectionStart ?? el.value.length
	});
	const handleKey = (e) => {
		onKeyDown?.(e);
		if (e.defaultPrevented) return;
		const ctrl = e.ctrlKey && !e.metaKey && !e.altKey;
		if (e.key === "Enter") {
			e.preventDefault();
			terminal.submit();
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			dispatch({ type: "history-prev" });
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			dispatch({ type: "history-next" });
		} else if (e.key === "Tab" && !e.shiftKey) {
			e.preventDefault();
			terminal.complete();
		} else if (ctrl && e.key.toLowerCase() === "c") {
			if (hasSelection()) {
				e.preventDefault();
				terminal.copy(window.getSelection()?.toString() ?? "");
				return;
			}
			e.preventDefault();
			terminal.interrupt();
		} else if (ctrl && e.key.toLowerCase() === "l") {
			e.preventDefault();
			terminal.clear();
		}
	};
	return /* @__PURE__ */ jsx("input", {
		ref: inputRef,
		type: "text",
		"aria-label": "Terminal input",
		autoComplete: "off",
		autoCorrect: "off",
		autoCapitalize: "off",
		spellCheck: false,
		"data-terminal-input": "",
		...rest,
		value: input.value,
		onChange: (e) => sync(e.currentTarget),
		onSelect: (e) => sync(e.currentTarget),
		onKeyDown: handleKey,
		onFocus: (e) => {
			onFocus?.(e);
			setFocused(true);
		},
		onBlur: (e) => {
			onBlur?.(e);
			setFocused(false);
		},
		style: {
			position: "absolute",
			left: 0,
			top: 0,
			width: 1,
			height: 1,
			opacity: 0,
			padding: 0,
			border: 0,
			pointerEvents: "none",
			...style
		}
	});
}
/** The headless terminal parts. Compose them, or use the styled `Terminal` preset from the ui layer. */
const TerminalView = {
	Root,
	Viewport,
	Line,
	Span,
	Cursor,
	Prompt,
	Input
};
//#endregion
export { TERMINAL_CURSOR_BLINK_MS, TERMINAL_ROW_HEIGHT, TerminalView, useTerminal, useTerminalContext };
