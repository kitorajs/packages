"use client";
import { groupHits } from "../core/search.js";
import { useControllableState } from "./use-controllable.js";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useKeyboardOrLocal } from "@kitora/keyboard";
import { listIndex, listMove } from "@kitora/keyboard/roving";
//#region src/react/use-search-box.ts
/** The hits of an empty query: one shared list, so its identity is stable across renders. */
const NO_HITS = [];
/** Default rows per group before the rest are cut. */
const DEFAULT_LIMIT_PER_GROUP = 5;
function isThenable(value) {
	return typeof value === "object" && value !== null && "then" in value && typeof value.then === "function";
}
/** The search box's state machine; see the file header. */
function useSearchBox(options) {
	const { search, getKey, groupOf, groupOrder, limitPerGroup = 5, onSelect, onSubmit, recent, variant = "popover", debounceMs = 0, shortcut, autoFocus, label = "Search" } = options;
	const [query, setQueryState] = useControllableState(options.query, options.defaultQuery ?? "", options.onQueryChange);
	const [openState, setOpenState] = useControllableState(options.open, options.defaultOpen ?? false, options.onOpenChange);
	const open = variant === "inline" || openState;
	const [answer, setAnswer] = useState({
		query: "",
		hits: []
	});
	const [status, setStatus] = useState("idle");
	const [error, setError] = useState(null);
	const [active, setActive] = useState(-1);
	const inputRef = useRef(null);
	const listRef = useRef(null);
	const baseId = useId();
	const trimmed = query.trim();
	useLayoutEffect(() => {
		if (!trimmed) {
			setAnswer({
				query: "",
				hits: []
			});
			setStatus("idle");
			return;
		}
		const controller = new AbortController();
		const run = () => {
			let result;
			try {
				result = search(trimmed, controller.signal);
			} catch (failure) {
				setError(failure);
				setStatus("error");
				return;
			}
			if (!isThenable(result)) {
				setAnswer({
					query: trimmed,
					hits: result
				});
				setStatus("ready");
				return;
			}
			setStatus("loading");
			result.then((hits) => {
				if (controller.signal.aborted) return;
				setAnswer({
					query: trimmed,
					hits
				});
				setError(null);
				setStatus("ready");
			}, (failure) => {
				if (controller.signal.aborted) return;
				setError(failure);
				setStatus("error");
			});
		};
		const timer = debounceMs > 0 ? setTimeout(run, debounceMs) : null;
		if (timer === null) run();
		else setStatus("loading");
		return () => {
			if (timer !== null) clearTimeout(timer);
			controller.abort();
		};
	}, [
		search,
		trimmed,
		debounceMs
	]);
	const hits = trimmed ? answer.hits : NO_HITS;
	const order = useMemo(() => groupOrder ?? [], [groupOrder]);
	const rows = useMemo(() => {
		const out = [];
		const push = (make) => {
			const option = make(out.length);
			out.push(option);
			return option;
		};
		if (!trimmed) return {
			options: out,
			recentOptions: (recent?.recent ?? []).map((q) => push((index) => ({
				kind: "recent",
				key: `recent:${q}`,
				index,
				query: q
			}))),
			groups: [],
			allOption: null
		};
		return {
			options: out,
			recentOptions: [],
			groups: (groupOf ? groupHits(hits, groupOf, {
				limit: limitPerGroup,
				order
			}) : [{
				id: "",
				hits: hits.slice(0, limitPerGroup * 2),
				total: hits.length
			}]).map((group) => ({
				id: group.id,
				total: group.total,
				options: group.hits.map((hit) => push((index) => ({
					kind: "hit",
					key: `hit:${getKey(hit.item)}`,
					index,
					hit
				})))
			})),
			allOption: onSubmit ? push((index) => ({
				kind: "all",
				key: "all",
				index,
				query: trimmed
			})) : null
		};
	}, [
		trimmed,
		recent?.recent,
		hits,
		groupOf,
		limitPerGroup,
		order,
		getKey,
		onSubmit
	]);
	const list = rows.options;
	useEffect(() => setActive(trimmed ? 0 : -1), [trimmed]);
	useEffect(() => {
		if (active < 0) return;
		listRef.current?.querySelector(`#${CSS.escape(`${baseId}-opt-${active}`)}`)?.scrollIntoView({ block: "nearest" });
	}, [active, baseId]);
	useEffect(() => {
		if (autoFocus) inputRef.current?.focus();
	}, [autoFocus]);
	const keyboard = useKeyboardOrLocal();
	useEffect(() => {
		if (shortcut === void 0) return;
		const id = `search.focus.${baseId.replace(/[^\w-]/g, "")}`;
		const unregister = keyboard.commands.add(id, {
			title: `Focus ${label}`,
			category: "Search",
			run: () => {
				inputRef.current?.focus();
				setOpenState(true);
			}
		});
		const rules = keyboard.keymap.add("default", [{
			key: shortcut,
			command: id
		}]);
		return () => {
			rules.dispose();
			unregister();
		};
	}, [
		keyboard,
		shortcut,
		baseId,
		label,
		setOpenState
	]);
	const close = useCallback(() => {
		if (variant === "popover") setOpenState(false);
	}, [variant, setOpenState]);
	const setQuery = useCallback((next) => {
		setQueryState(next);
		setOpenState(true);
	}, [setQueryState, setOpenState]);
	const choose = (index) => {
		const option = list[index];
		if (!option) return;
		if (option.kind === "recent") {
			setQuery(option.query);
			inputRef.current?.focus();
			return;
		}
		recent?.add(trimmed);
		if (option.kind === "hit") onSelect?.(option.hit.item, trimmed);
		else onSubmit?.(option.query);
		close();
	};
	/** Ctrl+Home / Ctrl+End jump to the ends; plain Home / End stay with the input's caret. */
	const cornerMove = (event) => {
		if (!event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return null;
		return event.key === "Home" ? "first" : event.key === "End" ? "last" : null;
	};
	const onKeyDown = (event) => {
		const move = cornerMove(event) ?? listMove(event, { homeEnd: false });
		if (move) {
			event.preventDefault();
			setOpenState(true);
			const next = listIndex(move, active, {
				count: list.length,
				loop: true
			});
			if (next !== null) setActive(next);
		} else if (event.key === "Enter") {
			event.preventDefault();
			if (list[active]) choose(active);
			else if (trimmed && onSubmit) {
				recent?.add(trimmed);
				onSubmit(trimmed);
				close();
			}
		} else if (event.key === "Escape") {
			if (open && variant === "popover") setOpenState(false);
			else setQueryState("");
		}
	};
	const showList = open && (variant === "inline" || trimmed !== "" || list.length > 0);
	const ids = {
		list: `${baseId}-list`,
		recentLabel: `${baseId}-recent`,
		option: (index) => `${baseId}-opt-${index}`
	};
	return {
		query,
		trimmed,
		setQuery,
		open,
		setOpen: setOpenState,
		showList,
		status,
		error,
		active,
		setActive,
		choose,
		variant,
		label,
		shortcut,
		recent,
		ids,
		hits,
		groups: rows.groups,
		recentOptions: rows.recentOptions,
		allOption: rows.allOption,
		options: list,
		hitCount: hits.length,
		clear: () => {
			setQueryState("");
			inputRef.current?.focus();
		},
		getRootProps: () => ({
			onBlur: (event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) close();
			},
			"data-open": showList || void 0,
			"data-variant": variant,
			"data-status": status
		}),
		getInputProps: () => ({
			ref: inputRef,
			role: "combobox",
			"aria-label": label,
			"aria-expanded": showList,
			"aria-controls": ids.list,
			"aria-autocomplete": "list",
			"aria-activedescendant": showList && active >= 0 ? ids.option(active) : void 0,
			"aria-busy": status === "loading",
			value: query,
			spellCheck: false,
			autoComplete: "off",
			onChange: (event) => setQuery(event.target.value),
			onFocus: () => setOpenState(true),
			onKeyDown
		}),
		getListProps: () => ({
			id: ids.list,
			role: "listbox",
			"aria-label": `${label} results`,
			ref: listRef
		}),
		getOptionProps: (index) => ({
			id: ids.option(index),
			role: "option",
			"aria-selected": index === active,
			"data-active": index === active || void 0,
			"data-kind": list[index]?.kind ?? "hit",
			onMouseDown: (event) => event.preventDefault(),
			onMouseMove: () => setActive(index),
			onClick: () => choose(index)
		})
	};
}
//#endregion
export { DEFAULT_LIMIT_PER_GROUP, useSearchBox };
