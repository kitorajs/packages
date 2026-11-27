"use client";
import "../core/virtual.js";
import { EMPTY_LOG_FILTER, LOG_LEVELS, compileLogQuery, countLogLevels, createLogEntry, createLogLineLayout, defaultLogParser, filterLogEntries, formatLogTime, logDetailLines, logEntriesToText, logLineOfRow, logMatchRanges, logRowAtLine, logRowLines, logWrappedLines, searchLogEntries, stepLogHit } from "../core/log.js";
import { copyText } from "../dom/clipboard.js";
import { downloadText } from "../dom/download.js";
import { useVirtualRows } from "./use-virtual-rows.js";
import { createContext, useCallback, useContext, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDefaultLocale, useStickToBottom } from "@kitora/primitives/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/log-viewer.tsx
/** Default px height of one text line (a single-line row). */
const LOG_LINE_HEIGHT = 20;
/** Default cap on entries kept from a live source; the oldest are dropped first. */
const LOG_MAX_ENTRIES = 5e4;
const EMPTY_ENTRIES = [];
function useControllable(value, defaultValue, onChange) {
	const [inner, setInner] = useState(defaultValue);
	const controlled = value !== void 0;
	return [controlled ? value : inner, useCallback((next) => {
		if (!controlled) setInner(next);
		onChange?.(next);
	}, [controlled, onChange])];
}
function toEntry(item, id, parser, levels) {
	return typeof item === "string" ? parser.parse(item, id) : createLogEntry(id, item, levels);
}
/** Entries from a live source, capped at `max`, numbered in arrival order. */
function useSourceEntries(source, parser, levels, max) {
	const [entries, setEntries] = useState(EMPTY_ENTRIES);
	useEffect(() => {
		if (!source) return;
		let nextId = 0;
		const convert = (items) => items.map((item) => toEntry(item, nextId++, parser, levels));
		setEntries(convert(source.snapshot?.() ?? []).slice(-max));
		return source.subscribe((batch) => {
			const fresh = convert(batch);
			setEntries((prev) => {
				const next = prev.concat(fresh);
				return next.length > max ? next.slice(next.length - max) : next;
			});
		});
	}, [
		source,
		parser,
		levels,
		max
	]);
	return source ? entries : EMPTY_ENTRIES;
}
/** All the state a log view needs. Hand the result to `<LogView.Root viewer={…}>`. */
function useLogViewer(options = {}) {
	const parser = options.parser ?? defaultLogParser;
	const levels = options.levels ?? LOG_LEVELS;
	const lineHeight = options.lineHeight ?? 20;
	const live = useSourceEntries(options.source, parser, levels, options.maxEntries ?? 5e4);
	const lines = options.lines;
	const parsedLines = useMemo(() => lines ? lines.map((line, i) => parser.parse(line, i)) : void 0, [lines, parser]);
	const entries = options.source ? live : options.entries ?? parsedLines ?? EMPTY_ENTRIES;
	const [filter, setFilter] = useControllable(options.filter, options.defaultFilter ?? EMPTY_LOG_FILTER, options.onFilterChange);
	const [search, setSearch] = useControllable(options.search, options.defaultSearch ?? "", options.onSearchChange);
	const [follow, setFollowState] = useControllable(options.follow, options.defaultFollow ?? Boolean(options.source), options.onFollowChange);
	const [wrap, setWrap] = useControllable(options.wrap, options.defaultWrap ?? false, options.onWrapChange);
	const [timeMode, setTimeMode] = useControllable(options.timeMode, options.defaultTimeMode ?? "absolute", options.onTimeModeChange);
	const deferredFilter = useDeferredValue(filter);
	const deferredSearch = useDeferredValue(search);
	const { visible, filterMs } = useMemo(() => {
		const t0 = performance.now();
		return {
			visible: filterLogEntries(entries, deferredFilter),
			filterMs: performance.now() - t0
		};
	}, [entries, deferredFilter]);
	const counts = useMemo(() => countLogLevels(entries), [entries]);
	const hits = useMemo(() => searchLogEntries(entries, visible, deferredSearch), [
		entries,
		visible,
		deferredSearch
	]);
	const filterQuery = useMemo(() => compileLogQuery(filter.text), [filter.text]);
	const searchQuery = useMemo(() => compileLogQuery(search), [search]);
	const [hitCursor, setHitCursor] = useState({
		query: "",
		index: -1
	});
	const activeHit = hits.length === 0 ? -1 : hitCursor.query === deferredSearch ? Math.min(hitCursor.index, hits.length - 1) : 0;
	const listHandle = useRef(null);
	const scrollToPosition = useCallback((position) => listHandle.current?.scrollToPosition(position), []);
	const stepHit = useCallback((direction) => {
		const next = stepLogHit(hits.length, activeHit, direction);
		setHitCursor({
			query: deferredSearch,
			index: next
		});
		if (next >= 0) {
			setFollowState(false);
			scrollToPosition(hits[next]);
		}
	}, [
		hits,
		activeHit,
		deferredSearch,
		scrollToPosition,
		setFollowState
	]);
	const [followOffAt, setFollowOffAt] = useState(-1);
	const lastId = entries.length > 0 ? entries[entries.length - 1].id : -1;
	const setFollow = useCallback((next) => {
		if (!next) setFollowOffAt(lastId);
		setFollowState(next);
	}, [lastId, setFollowState]);
	const newCount = useMemo(() => {
		if (follow || followOffAt < 0) return 0;
		let lo = 0;
		let hi = visible.length;
		while (lo < hi) {
			const mid = lo + hi >> 1;
			if (entries[visible[mid]].id > followOffAt) hi = mid;
			else lo = mid + 1;
		}
		return visible.length - lo;
	}, [
		follow,
		followOffAt,
		visible,
		entries
	]);
	const [atBottom, setAtBottom] = useState(true);
	const [expanded, setExpanded] = useState(() => /* @__PURE__ */ new Set());
	const toggleExpanded = useCallback((id) => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}, []);
	const toggleLevel = useCallback((level, solo = false) => {
		const hidden = new Set(filter.hiddenLevels);
		if (solo) {
			const others = levels.map((l) => l.name).filter((n) => n !== level);
			const alreadySolo = !hidden.has(level) && others.every((n) => hidden.has(n));
			setFilter({
				...filter,
				hiddenLevels: alreadySolo ? [] : others
			});
			return;
		}
		if (hidden.has(level)) hidden.delete(level);
		else hidden.add(level);
		setFilter({
			...filter,
			hiddenLevels: [...hidden]
		});
	}, [
		filter,
		levels,
		setFilter
	]);
	const exportFileName = options.exportFileName ?? "logs.txt";
	const download = options.download ?? downloadText;
	const copier = options.copy ?? copyText;
	const formatTime = options.formatTime ?? formatLogTime;
	const exportVisible = useCallback(() => download(exportFileName, logEntriesToText(entries, visible)), [
		download,
		entries,
		visible,
		exportFileName
	]);
	const copyEntry = useCallback(async (entry) => await copier(entry.raw) !== false, [copier]);
	const timeBase = entries.find((e) => e.time !== void 0)?.time ?? 0;
	return {
		entries,
		levels,
		visible,
		filterMs,
		counts,
		filter,
		setFilter,
		toggleLevel,
		filterError: filterQuery.ok ? void 0 : filterQuery.error,
		search,
		setSearch,
		searchError: searchQuery.ok ? void 0 : searchQuery.error,
		hits,
		activeHit,
		stepHit,
		live: Boolean(options.source),
		follow,
		setFollow,
		newCount,
		atBottom,
		setAtBottom,
		wrap,
		setWrap,
		timeMode,
		setTimeMode,
		timeBase,
		expanded,
		toggleExpanded,
		lineHeight,
		copyEntry,
		formatTime,
		exportVisible,
		scrollToPosition,
		listHandle
	};
}
const LogViewerContext = /* @__PURE__ */ createContext(null);
/** The viewer from the nearest `LogView.Root`. */
function useLogViewerContext() {
	const v = useContext(LogViewerContext);
	if (!v) throw new Error("LogView parts must be rendered inside <LogView.Root>");
	return v;
}
const LogRowContext = /* @__PURE__ */ createContext(null);
/** The row from the nearest `LogView.Row`. */
function useLogRow() {
	const r = useContext(LogRowContext);
	if (!r) throw new Error("LogView row parts must be rendered inside <LogView.Row>");
	return r;
}
/** Root of the headless log viewer: provides the `useLogViewer` state to the parts and marks follow and wrap with data attributes. */
function Root({ viewer, ...props }) {
	return /* @__PURE__ */ jsx(LogViewerContext.Provider, {
		value: viewer,
		children: /* @__PURE__ */ jsx("div", {
			"data-log-view": "",
			"data-following": viewer.follow ? "" : void 0,
			"data-wrap": viewer.wrap ? "" : void 0,
			...props
		})
	});
}
/** The log viewer's toolbar: a `role="toolbar"` box for the level toggles, filter, search and view toggles. */
function Toolbar(props) {
	return /* @__PURE__ */ jsx("div", {
		role: "toolbar",
		"aria-label": "Log controls",
		...props
	});
}
/** Show / hide one level. Alt- or ⌘-click shows only that level. */
function LevelToggle({ level, children, onClick, ...props }) {
	const v = useLogViewerContext();
	const label = v.levels.find((l) => l.name === level)?.label ?? level.toUpperCase();
	const count = v.counts.get(level) ?? 0;
	const active = !v.filter.hiddenLevels.includes(level);
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-pressed": active,
		"aria-label": `${label}: ${count} lines, ${active ? "shown" : "hidden"}`,
		title: "Click to toggle, Alt-click to show only this level",
		"data-level": level,
		"data-active": active ? "" : void 0,
		"data-empty": count === 0 ? "" : void 0,
		onClick: (e) => {
			onClick?.(e);
			if (!e.defaultPrevented) v.toggleLevel(level, e.altKey || e.metaKey);
		},
		...props,
		children: children ? children({
			level,
			label,
			count,
			active
		}) : `${label} ${count}`
	});
}
/** The filter box: hides lines that do not match its text or `/regex/`, and marks a broken regex invalid. */
function Filter(props) {
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("input", {
		type: "search",
		"aria-label": "Filter lines (text or /regex/)",
		placeholder: "Filter or /re/",
		spellCheck: false,
		"aria-invalid": v.filterError ? true : void 0,
		title: v.filterError,
		"data-invalid": v.filterError ? "" : void 0,
		value: v.filter.text,
		onChange: (e) => v.setFilter({
			...v.filter,
			text: e.target.value
		}),
		...props
	});
}
/** The search box: Enter = next hit, Shift+Enter = previous, Escape clears. */
function Search({ onKeyDown, ...props }) {
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("input", {
		type: "search",
		"aria-label": "Search lines (Enter next, Shift+Enter previous)",
		placeholder: "Search…",
		spellCheck: false,
		"aria-invalid": v.searchError ? true : void 0,
		"data-invalid": v.searchError ? "" : void 0,
		value: v.search,
		onChange: (e) => v.setSearch(e.target.value),
		onKeyDown: (e) => {
			onKeyDown?.(e);
			if (e.defaultPrevented) return;
			if (e.key === "Enter") {
				e.preventDefault();
				v.stepHit(e.shiftKey ? -1 : 1);
			} else if (e.key === "Escape" && v.search !== "") {
				e.preventDefault();
				v.setSearch("");
			}
		},
		...props
	});
}
/** `n of m` for the search box. */
function SearchCount({ children, ...props }) {
	const v = useLogViewerContext();
	const current = v.activeHit + 1;
	const total = v.hits.length;
	if (v.search.trim() === "") return null;
	return /* @__PURE__ */ jsx("div", {
		"aria-live": "polite",
		"data-empty": total === 0 ? "" : void 0,
		...props,
		children: children ? children({
			current,
			total
		}) : total === 0 ? "No hits" : `${current} of ${total}`
	});
}
/** A button that steps to the next or previous search hit; disabled when there are none. */
function SearchStep({ direction, children, ...props }) {
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": direction === 1 ? "Next hit" : "Previous hit",
		disabled: v.hits.length === 0,
		onClick: () => v.stepHit(direction),
		...props,
		children: children ?? (direction === 1 ? "↓" : "↑")
	});
}
function renderToggle(children, on, fallback) {
	if (typeof children === "function") return children(on);
	return children ?? fallback;
}
/** A pressed-state button that turns line wrapping on and off. */
function WrapToggle({ children, ...props }) {
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-pressed": v.wrap,
		"aria-label": "Wrap long lines",
		"data-active": v.wrap ? "" : void 0,
		onClick: () => v.setWrap(!v.wrap),
		...props,
		children: renderToggle(children, v.wrap, "Wrap")
	});
}
/** A pressed-state button that switches timestamps between absolute and relative. */
function TimeToggle({ children, ...props }) {
	const v = useLogViewerContext();
	const relative = v.timeMode === "relative";
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-pressed": relative,
		"aria-label": "Relative timestamps",
		"data-mode": v.timeMode,
		onClick: () => v.setTimeMode(relative ? "absolute" : "relative"),
		...props,
		children: renderToggle(children, relative, relative ? "Relative" : "Absolute")
	});
}
/** Follow tail on / off. */
function FollowButton({ children, ...props }) {
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-pressed": v.follow,
		"aria-label": "Follow tail",
		"data-active": v.follow ? "" : void 0,
		onClick: () => v.setFollow(!v.follow),
		...props,
		children: renderToggle(children, v.follow, "Follow")
	});
}
/** The "Jump to latest (N new)" pill; renders only while follow is off and there is something below the fold. */
function JumpToLatest({ children, ...props }) {
	const v = useLogViewerContext();
	if (v.follow || v.visible.length === 0 || (v.atBottom || !v.live) && v.newCount === 0) return null;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-new": v.newCount > 0 ? "" : void 0,
		onClick: () => v.setFollow(true),
		...props,
		children: children ? children(v.newCount) : v.newCount > 0 ? `Jump to latest (${v.newCount} new)` : "Jump to latest"
	});
}
/** A button that exports the visible lines as a text file; disabled when nothing is visible. */
function ExportButton({ children, ...props }) {
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": "Export visible lines",
		disabled: v.visible.length === 0,
		onClick: v.exportVisible,
		...props,
		children: children ?? "Export"
	});
}
/** The status line (`role="status"`): visible and total line counts, or your own render. */
function Status({ children, ...props }) {
	const v = useLogViewerContext();
	const locale = useDefaultLocale();
	const state = {
		visible: v.visible.length,
		total: v.entries.length,
		filterMs: v.filterMs,
		following: v.follow,
		live: v.live
	};
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		...props,
		children: children ? children(state) : `${state.visible.toLocaleString(locale)} of ${state.total.toLocaleString(locale)} lines`
	});
}
/** Characters subtracted from the measured width so a wrap estimate never under-counts a line. */
const WRAP_SAFETY_CHARS = 2;
const CHAR_PROBE = "0".repeat(100);
/** The virtualised list of visible entries: renders only the rows on screen, works out wrapped heights, and follows the tail while follow is on. */
function List({ renderRow, wrapIndent = 0, contentProps, empty, onScroll, style, ...props }) {
	const v = useLogViewerContext();
	const { entries, visible, expanded, wrap, lineHeight, hits, activeHit, follow, setFollow, search, setAtBottom } = v;
	const probe = useRef(null);
	const [columns, setColumns] = useState(0);
	const hitSet = useMemo(() => new Set(hits), [hits]);
	const activePosition = activeHit >= 0 ? hits[activeHit] : -1;
	const layout = useMemo(() => {
		const anyExpanded = expanded.size > 0;
		if (!wrap && !anyExpanded) return createLogLineLayout(visible.length);
		const messageColumns = Math.max(1, columns - wrapIndent - WRAP_SAFETY_CHARS);
		return createLogLineLayout(visible.length, (p) => {
			const e = entries[visible[p]];
			let lines = wrap ? logWrappedLines(e.message, messageColumns) : 1;
			if (anyExpanded && expanded.has(e.id)) lines += logDetailLines(e).length;
			return lines;
		});
	}, [
		visible,
		entries,
		expanded,
		wrap,
		columns,
		wrapIndent
	]);
	const rows = useVirtualRows({
		count: layout.totalLines,
		rowHeight: lineHeight
	});
	const el = rows.element;
	const rowsRef = rows.ref;
	const { scrollerRef, contentRef, away } = useStickToBottom({
		threshold: 4,
		stuck: follow,
		onStuckChange: setFollow,
		preserveOnPrepend: false
	});
	const setScroller = useCallback((node) => {
		rowsRef(node);
		scrollerRef.current = node;
	}, [rowsRef, scrollerRef]);
	useLayoutEffect(() => {
		setAtBottom(!away);
	}, [away, setAtBottom]);
	useLayoutEffect(() => {
		if (!el || !wrap) return;
		const measure = () => {
			const charWidth = (probe.current?.getBoundingClientRect().width ?? 0) / CHAR_PROBE.length;
			if (charWidth > 0) setColumns(Math.floor(el.clientWidth / charWidth));
		};
		measure();
		const ro = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(measure);
		ro?.observe(el);
		return () => ro?.disconnect();
	}, [el, wrap]);
	const layoutRef = useRef(layout);
	layoutRef.current = layout;
	useEffect(() => {
		const handle = v.listHandle;
		handle.current = { scrollToPosition(position) {
			if (!el) return;
			const l = layoutRef.current;
			const top = logLineOfRow(l, position) * lineHeight;
			const height = logRowLines(l, position) * lineHeight;
			if (top < el.scrollTop || top + height > el.scrollTop + el.clientHeight) el.scrollTop = Math.max(0, top - el.clientHeight / 3);
		} };
		return () => {
			handle.current = null;
		};
	}, [
		el,
		lineHeight,
		v.listHandle
	]);
	useLayoutEffect(() => {
		if (el && follow) el.scrollTop = el.scrollHeight;
	}, [
		follow,
		el,
		layout.totalLines
	]);
	const startRow = logRowAtLine(layout, rows.start);
	const endRow = rows.end > rows.start ? logRowAtLine(layout, rows.end - 1) + 1 : startRow;
	const offsetTop = logLineOfRow(layout, startRow) * lineHeight;
	const items = [];
	for (let p = startRow; p < endRow && p < visible.length; p++) {
		const entry = entries[visible[p]];
		const isExpanded = expanded.has(entry.id);
		const lines = logRowLines(layout, p);
		const detail = isExpanded ? logDetailLines(entry) : [];
		const state = {
			entry,
			position: p,
			expanded: isExpanded,
			expandable: entry.fields !== void 0,
			hit: search !== "" && hitSet.has(p),
			activeHit: p === activePosition,
			messageLines: lines - detail.length,
			detail,
			style: { height: lines * lineHeight }
		};
		items.push(/* @__PURE__ */ jsx(LogRowContext.Provider, {
			value: state,
			children: renderRow ? renderRow(state) : /* @__PURE__ */ jsx(Row, {})
		}, entry.id));
	}
	return /* @__PURE__ */ jsxs("div", {
		ref: setScroller,
		role: "log",
		"aria-live": "off",
		"aria-label": "Log lines",
		tabIndex: 0,
		"data-log-list": "",
		style: {
			overflow: "auto",
			...style
		},
		onScroll,
		...props,
		children: [visible.length === 0 && empty ? empty : null, /* @__PURE__ */ jsxs("div", {
			...contentProps,
			ref: contentRef,
			style: {
				height: layout.totalLines * lineHeight,
				position: "relative",
				...contentProps?.style
			},
			children: [wrap ? /* @__PURE__ */ jsx("span", {
				ref: probe,
				"aria-hidden": true,
				style: {
					position: "absolute",
					top: 0,
					left: 0,
					visibility: "hidden",
					whiteSpace: "pre",
					pointerEvents: "none"
				},
				children: CHAR_PROBE
			}) : null, /* @__PURE__ */ jsx("div", {
				style: { transform: `translateY(${offsetTop}px)` },
				children: items
			})]
		})]
	});
}
/** One row. Must be rendered by `LogView.List` (directly or through `renderRow`), which supplies its state. */
function Row({ children, style, ...props }) {
	const r = useLogRow();
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("div", {
		"data-log-row": "",
		"data-level": r.entry.level,
		"data-json": r.entry.json ? "" : void 0,
		"data-expanded": r.expanded ? "" : void 0,
		"data-hit": r.hit ? "" : void 0,
		"data-active-hit": r.activeHit ? "" : void 0,
		"aria-current": r.activeHit ? "true" : void 0,
		style: {
			height: (r.messageLines + r.detail.length) * v.lineHeight,
			lineHeight: `${v.lineHeight}px`,
			overflow: "hidden",
			...style
		},
		...props,
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Line, { children: [
			/* @__PURE__ */ jsx(Expander, {}),
			/* @__PURE__ */ jsx(Time, {}),
			/* @__PURE__ */ jsx(Level, {}),
			/* @__PURE__ */ jsx(Source, {}),
			/* @__PURE__ */ jsx(Message, {}),
			/* @__PURE__ */ jsx(CopyButton, {})
		] }), /* @__PURE__ */ jsx(Detail, {})] })
	});
}
/** The row's first (message) line box. */
function Line({ style, ...props }) {
	const r = useLogRow();
	const v = useLogViewerContext();
	return /* @__PURE__ */ jsx("div", {
		"data-log-line": "",
		style: {
			height: r.messageLines * v.lineHeight,
			...style
		},
		...props
	});
}
/** The chevron that expands a JSON row's fields; renders an inert spacer for rows without fields. */
function Expander({ children, ...props }) {
	const r = useLogRow();
	const v = useLogViewerContext();
	if (!r.expandable) return /* @__PURE__ */ jsx("span", {
		"data-log-expander": "",
		"data-disabled": "",
		"aria-hidden": true,
		className: props.className
	});
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-log-expander": "",
		"aria-expanded": r.expanded,
		"aria-label": r.expanded ? "Collapse fields" : "Expand fields",
		"data-expanded": r.expanded ? "" : void 0,
		onClick: () => v.toggleExpanded(r.entry.id),
		...props,
		children: renderToggle(children, r.expanded, r.expanded ? "▾" : "▸")
	});
}
/** A row's timestamp as a `<time>` element, formatted with the viewer's time formatter and mode. */
function Time(props) {
	const r = useLogRow();
	const v = useLogViewerContext();
	if (r.entry.time === void 0) return /* @__PURE__ */ jsx("span", {
		"data-log-time": "",
		"data-empty": "",
		...props
	});
	return /* @__PURE__ */ jsx("time", {
		"data-log-time": "",
		dateTime: new Date(r.entry.time).toISOString(),
		...props,
		children: v.formatTime(r.entry.time, v.timeMode, v.timeBase)
	});
}
/** A row's level label, with `data-log-level` for colouring. */
function Level(props) {
	const r = useLogRow();
	const spec = useLogViewerContext().levels.find((l) => l.name === r.entry.level);
	return /* @__PURE__ */ jsx("span", {
		"data-log-level": r.entry.level,
		...props,
		children: spec?.label ?? r.entry.level.toUpperCase()
	});
}
/** A row's source (logger or service name); empty when the entry has none. */
function Source(props) {
	const r = useLogRow();
	return /* @__PURE__ */ jsx("span", {
		"data-log-source": "",
		"data-empty": r.entry.source ? void 0 : "",
		title: r.entry.source,
		...props,
		children: r.entry.source ?? ""
	});
}
/** The message, with search hits wrapped in `<mark data-log-hit>` (the active row's carry `data-active`). */
function Message({ markClassName, ...props }) {
	const r = useLogRow();
	const v = useLogViewerContext();
	const text = r.entry.message;
	const ranges = r.hit ? logMatchRanges(text, v.search) : [];
	const parts = [];
	let at = 0;
	for (const [start, end] of ranges) {
		if (start > at) parts.push(text.slice(at, start));
		parts.push(/* @__PURE__ */ jsx("mark", {
			"data-log-hit": "",
			"data-active": r.activeHit ? "" : void 0,
			className: markClassName,
			children: text.slice(start, end)
		}, start));
		at = end;
	}
	if (at < text.length) parts.push(text.slice(at));
	return /* @__PURE__ */ jsx("span", {
		"data-log-message": "",
		style: {
			whiteSpace: v.wrap ? "pre-wrap" : "pre",
			wordBreak: v.wrap ? "break-all" : void 0
		},
		...props,
		children: parts
	});
}
/** A button that copies the row's raw line and shows "Copied" for a moment. */
function CopyButton({ children, ...props }) {
	const r = useLogRow();
	const v = useLogViewerContext();
	const [copied, setCopied] = useState(false);
	useEffect(() => {
		if (!copied) return;
		const t = setTimeout(() => setCopied(false), 1200);
		return () => clearTimeout(t);
	}, [copied]);
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-log-copy": "",
		"data-copied": copied ? "" : void 0,
		"aria-label": "Copy line",
		onClick: () => {
			v.copyEntry(r.entry).then(setCopied);
		},
		...props,
		children: renderToggle(children, copied, copied ? "Copied" : "Copy")
	});
}
const DETAIL_INDENT_PX = 16;
/** The expanded JSON fields, one line per leaf or bracket. Renders nothing when collapsed. */
function Detail({ renderLine, indent = DETAIL_INDENT_PX, ...props }) {
	const r = useLogRow();
	const v = useLogViewerContext();
	if (r.detail.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-log-detail": "",
		role: "group",
		"aria-label": "Fields",
		...props,
		children: r.detail.map((line, i) => renderLine ? renderLine(line, i) : /* @__PURE__ */ jsxs("div", {
			"data-log-detail-line": "",
			"data-kind": line.kind,
			style: {
				height: v.lineHeight,
				paddingLeft: line.depth * indent,
				whiteSpace: "pre"
			},
			children: [line.key !== void 0 ? /* @__PURE__ */ jsxs("span", {
				"data-log-detail-key": "",
				children: [line.key, ": "]
			}) : null, /* @__PURE__ */ jsx("span", {
				"data-log-detail-value": "",
				"data-kind": line.kind,
				children: line.text
			})]
		}, i))
	});
}
/** Headless log viewer parts. Compose them inside `<LogView.Root viewer={useLogViewer(…)}>`. */
const LogView = {
	Root,
	Toolbar,
	LevelToggle,
	Filter,
	Search,
	SearchCount,
	SearchStep,
	WrapToggle,
	TimeToggle,
	FollowButton,
	JumpToLatest,
	ExportButton,
	Status,
	List,
	Row,
	Line,
	Expander,
	Time,
	Level,
	Source,
	Message,
	CopyButton,
	Detail
};
//#endregion
export { LOG_LINE_HEIGHT, LOG_MAX_ENTRIES, LogView, useLogRow, useLogViewer, useLogViewerContext };
