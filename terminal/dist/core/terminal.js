import { ANSI_PLAIN_STYLE, createAnsiParser } from "./ansi.js";
//#region src/core/terminal.ts
/** Default number of lines kept before the oldest are dropped. */
const TERMINAL_DEFAULT_SCROLLBACK = 1e4;
/** Default number of submitted lines remembered by the input history. */
const TERMINAL_DEFAULT_HISTORY_LIMIT = 500;
/** Tab stops every N columns, as in every terminal since the VT100. */
const TERMINAL_TAB_WIDTH = 8;
/** Plain text of one line. */
function terminalLineText(line) {
	let s = "";
	for (const span of line.spans) s += span.text;
	return s;
}
/** Length of a line in columns (one UTF-16 unit per column; wide glyphs are not measured). */
function lineLength(spans) {
	let n = 0;
	for (const span of spans) n += span.text.length;
	return n;
}
/** Append `text` to `spans`, merging into the last span when its style is the same object. */
function appendSpan(spans, text, style) {
	if (text === "") return;
	const last = spans[spans.length - 1];
	if (last && last.style === style) spans[spans.length - 1] = {
		text: last.text + text,
		style
	};
	else spans.push({
		text,
		style
	});
}
/** The spans covering columns [from, to) of `spans`. */
function sliceSpans(spans, from, to) {
	const out = [];
	let col = 0;
	for (const span of spans) {
		const end = col + span.text.length;
		if (end > from && col < to) appendSpan(out, span.text.slice(Math.max(0, from - col), Math.min(span.text.length, to - col)), span.style);
		col = end;
		if (col >= to) break;
	}
	return out;
}
/**
* Write `text` over `spans` starting at `col` (pads with spaces when `col` is past the end) and
* return the new span list. The core of `\r` redraws: "50%\r75%" leaves "75%".
*/
function overwriteSpans(spans, col, text, style) {
	const len = lineLength(spans);
	if (col >= len) {
		const out = spans.slice();
		if (col > len) appendSpan(out, " ".repeat(col - len), ANSI_PLAIN_STYLE);
		appendSpan(out, text, style);
		return out;
	}
	const out = sliceSpans(spans, 0, col);
	appendSpan(out, text, style);
	for (const s of sliceSpans(spans, col + text.length, len)) appendSpan(out, s.text, s.style);
	return out;
}
/** Creates a {@link TerminalBuffer}, the line store behind the terminal view. */
function createTerminalBuffer(options = {}) {
	const cap = Math.max(1, Math.floor(options.scrollback ?? 1e4));
	const parser = options.parser ?? createAnsiParser();
	let nextId = 0;
	let lines = [{
		id: nextId++,
		spans: []
	}];
	let column = 0;
	let version = 0;
	let trimmed = 0;
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => {
		version++;
		for (const l of listeners) l();
	};
	function write(chunk) {
		if (chunk === "") return;
		const tokens = parser.feed(chunk);
		if (tokens.length === 0) return;
		const next = lines.slice();
		let current = (next[next.length - 1]?.spans ?? []).slice();
		let dirty = false;
		const commit = () => {
			if (!dirty) return;
			next[next.length - 1] = {
				id: next[next.length - 1]?.id ?? nextId++,
				spans: current
			};
			dirty = false;
		};
		for (const t of tokens) switch (t.type) {
			case "text":
				current = overwriteSpans(current, column, t.text, t.style);
				column += t.text.length;
				dirty = true;
				break;
			case "tab": {
				const to = (Math.floor(column / 8) + 1) * 8;
				if (to > lineLength(current)) {
					current = overwriteSpans(current, column, " ".repeat(to - column), parser.style);
					dirty = true;
				}
				column = to;
				break;
			}
			case "newline":
				commit();
				next.push({
					id: nextId++,
					spans: []
				});
				current = [];
				column = 0;
				break;
			case "carriage-return":
			case "cursor-home":
				column = 0;
				break;
			case "backspace":
				column = Math.max(0, column - 1);
				break;
			case "erase-line": {
				const len = lineLength(current);
				if (t.mode === 0) current = sliceSpans(current, 0, column);
				else if (t.mode === 1) current = overwriteSpans(current, 0, " ".repeat(Math.min(column + 1, len)), ANSI_PLAIN_STYLE);
				else current = [];
				dirty = true;
				break;
			}
			case "erase-display": if (t.mode === 2 || t.mode === 3) {
				next.length = 0;
				next.push({
					id: nextId++,
					spans: []
				});
				current = [];
				column = 0;
				dirty = false;
			} else if (t.mode === 0) {
				current = sliceSpans(current, 0, column);
				dirty = true;
			}
		}
		commit();
		if (next.length > cap) {
			const drop = next.length - cap;
			next.splice(0, drop);
			trimmed += drop;
		}
		lines = next;
		notify();
	}
	function clear(keepCurrentLine = false) {
		const last = lines[lines.length - 1];
		if (keepCurrentLine && last) lines = [last];
		else {
			lines = [{
				id: nextId++,
				spans: []
			}];
			column = 0;
		}
		notify();
	}
	return {
		write,
		clear,
		get lines() {
			return lines;
		},
		get column() {
			return column;
		},
		get version() {
			return version;
		},
		get trimmed() {
			return trimmed;
		},
		text: () => lines.map(terminalLineText).join("\n"),
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/** Parse a whole ANSI string to lines in one go (static output, server rendering). */
function ansiToLines(text) {
	const buffer = createTerminalBuffer({ scrollback: Number.MAX_SAFE_INTEGER });
	buffer.write(text);
	return buffer.lines;
}
/** Creates an empty input line, optionally seeded with earlier history. */
function createTerminalInputState(history = []) {
	return {
		value: "",
		cursor: 0,
		history,
		historyIndex: null,
		draft: ""
	};
}
/** Applies an input action (typing, ↑ / ↓ history, Enter, Ctrl+C) to the input line state. */
function terminalInputReducer(state, action) {
	switch (action.type) {
		case "set": {
			const cursor = Math.max(0, Math.min(action.value.length, action.cursor ?? action.value.length));
			if (action.value === state.value && cursor === state.cursor) return state;
			return {
				...state,
				value: action.value,
				cursor,
				historyIndex: action.value === state.value ? state.historyIndex : null,
				draft: action.value === state.value ? state.draft : action.value
			};
		}
		case "history-prev": {
			if (state.history.length === 0) return state;
			const index = state.historyIndex === null ? state.history.length - 1 : Math.max(0, state.historyIndex - 1);
			if (index === state.historyIndex) return state;
			const value = state.history[index] ?? "";
			return {
				...state,
				historyIndex: index,
				value,
				cursor: value.length,
				draft: state.historyIndex === null ? state.value : state.draft
			};
		}
		case "history-next": {
			if (state.historyIndex === null) return state;
			const index = state.historyIndex + 1;
			if (index >= state.history.length) return {
				...state,
				historyIndex: null,
				value: state.draft,
				cursor: state.draft.length
			};
			const value = state.history[index] ?? "";
			return {
				...state,
				historyIndex: index,
				value,
				cursor: value.length
			};
		}
		case "submit": {
			const limit = action.historyLimit ?? 500;
			const line = state.value;
			return {
				value: "",
				cursor: 0,
				history: line.trim() !== "" && state.history[state.history.length - 1] !== line ? [...state.history, line].slice(-limit) : state.history,
				historyIndex: null,
				draft: ""
			};
		}
		case "reset": return {
			...state,
			value: "",
			cursor: 0,
			historyIndex: null,
			draft: ""
		};
	}
}
//#endregion
export { TERMINAL_DEFAULT_HISTORY_LIMIT, TERMINAL_DEFAULT_SCROLLBACK, TERMINAL_TAB_WIDTH, ansiToLines, createTerminalBuffer, createTerminalInputState, overwriteSpans, terminalInputReducer, terminalLineText };
