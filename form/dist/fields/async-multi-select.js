"use client";
import { deepEqual } from "../core/path.js";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, ResultCount, describedBy, labelIdOf } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Combobox } from "@kitora/primitives/react";
import { inputClassName } from "@kitora/ui/input";
import { Check, Loader2, Plus, X } from "lucide-react";
//#region src/fields/async-multi-select.tsx
/** The id the "Create …" row has among the combobox's items (an option value is never this: it holds a NUL). */
const CREATE_ROW = "\0create";
/** The reasons a chip removal reaches `onValueChange` with (its button, and Backspace on an empty input); Escape (`escape-key`) never removes a chip. */
const REMOVAL_REASONS = /* @__PURE__ */ new Set(["chip-remove-press", "none"]);
/** Default search debounce (ms). */
const ASYNC_MULTI_DEBOUNCE_MS = 250;
/** Joins `dependsOn` into one effect dependency (a newline never appears in a path). */
const DEPS_KEY_SEPARATOR = "\n";
/** Narrow a resource option (the K8 state holds `unknown[]`) to a remote option. */
const isRemoteOption = (o) => typeof o === "object" && o !== null && "value" in o && "label" in o && typeof o.value === "string" && typeof o.label === "string";
/** A multi-value combobox with chips whose options come from a server search, with paging, label memory and optional create. */
function AsyncMultiSelectField({ name, loadOptions, selectedOptions = [], onCreate, dependsOn = [], debounceMs = 250, max, onStale = "keep", ...rest }) {
	const msg = useMessages();
	const store = useFormStore();
	const rules = max !== void 0 ? [...rest.rules ?? [], {
		rule: "maxItems",
		value: max,
		message: msg.t("rule.count.atMost", { n: max })
	}] : rest.rules;
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "asyncMultiSelect", { props: {
		max,
		creatable: onCreate !== void 0
	} }));
	const value = useMemo(() => Array.isArray(f.value) ? f.value.filter((v) => typeof v === "string") : [], [f.value]);
	const [query, setQuery] = useState("");
	const [more, setMore] = useState({
		page: 0,
		options: [],
		hasMore: false,
		loading: false
	});
	const [creating, setCreating] = useState(false);
	const [createError, setCreateError] = useState(void 0);
	const labels = useRef(new Map(selectedOptions.map((o) => [o.value, o.label])));
	const loadRef = useRef(loadOptions);
	const lastHasMore = useRef(false);
	const timer = useRef(void 0);
	useEffect(() => {
		loadRef.current = loadOptions;
	});
	useEffect(() => () => clearTimeout(timer.current), []);
	const depsKey = dependsOn.join(DEPS_KEY_SEPARATOR);
	useEffect(() => {
		if (!store.getState(name).active) return;
		const deps = depsKey === "" ? [] : depsKey.split(DEPS_KEY_SEPARATOR);
		store.asyncResource(name, deps, async (parent, { signal, query: q }) => {
			const page = await loadRef.current({
				query: q ?? "",
				page: 0,
				parent,
				signal
			});
			lastHasMore.current = page.hasMore === true;
			return { options: page.options };
		});
		return () => store.releaseResource(name);
	}, [
		store,
		name,
		depsKey,
		f.active
	]);
	const res = store.getResource(name);
	const options = useMemo(() => {
		const first = (res.options ?? []).filter(isRemoteOption);
		return [...first, ...more.options.filter((o) => !first.some((x) => x.value === o.value))];
	}, [res.options, more.options]);
	for (const o of options) labels.current.set(o.value, o.label);
	const labelOf = (v) => labels.current.get(v) ?? v;
	const atMax = max !== void 0 && value.length >= max;
	const typed = query.trim();
	const canCreate = onCreate !== void 0 && typed !== "" && !options.some((o) => o.label.toLowerCase() === typed.toLowerCase());
	const off = rest.disabled || f.disabled;
	const hasMore = more.page === 0 ? lastHasMore.current : more.hasMore;
	const searched = useRef(false);
	const missing = !res.loading && res.error === void 0 && res.options !== void 0 && !hasMore ? value.filter((v) => !options.some((o) => o.value === v)) : [];
	const staleNext = onStale === "keep" || missing.length === 0 ? null : onStale === "clear" ? value.filter((v) => !missing.includes(v)) : [...onStale.set];
	const staleKey = staleNext === null || deepEqual(staleNext, value) ? null : JSON.stringify(staleNext);
	const staleNextRef = useRef(staleNext);
	staleNextRef.current = staleNext;
	const setValue = f.setValue;
	useEffect(() => {
		const next = staleNextRef.current;
		if (staleKey === null || next === null || searched.current) return;
		setValue(next);
	}, [staleKey, setValue]);
	const toggle = (v) => f.setValue(value.includes(v) ? value.filter((x) => x !== v) : atMax ? value : [...value, v]);
	const search = (q) => {
		searched.current = q !== "";
		setQuery(q);
		setMore({
			page: 0,
			options: [],
			hasMore: false,
			loading: false
		});
		clearTimeout(timer.current);
		timer.current = setTimeout(() => store.loadResource(name, q), debounceMs);
	};
	const loadMore = async () => {
		const page = more.page + 1;
		setMore((m) => ({
			...m,
			loading: true
		}));
		const ctl = new AbortController();
		const next = await loadRef.current({
			query,
			page,
			parent: void 0,
			signal: ctl.signal
		});
		setMore((m) => ({
			page,
			options: [...m.options, ...next.options],
			hasMore: next.hasMore === true,
			loading: false
		}));
	};
	const create = async () => {
		if (!onCreate || creating) return;
		setCreating(true);
		setCreateError(void 0);
		try {
			const created = await onCreate(typed);
			const list = isRemoteOption(created) ? [created] : created;
			for (const o of list) labels.current.set(o.value, o.label);
			setMore((m) => ({
				...m,
				options: [...list, ...m.options.filter((x) => !list.some((o) => o.value === x.value))]
			}));
			const next = [...value];
			let refused = false;
			for (const o of list) {
				if (next.includes(o.value)) continue;
				if (max !== void 0 && next.length >= max) refused = true;
				else next.push(o.value);
			}
			if (next.length !== value.length) f.setValue(next);
			if (refused && max !== void 0) setCreateError(msg.t("rule.count.atMost", { n: max }));
			setQuery("");
		} catch (err) {
			setCreateError(err instanceof Error ? err.message : msg.t("picker.createFailed"));
		} finally {
			setCreating(false);
		}
	};
	/** The combobox asked for a new list of chosen values: an option or the "Create …" row was pressed, or a chip was removed (its button, Backspace). */
	const changed = (next, reason) => {
		if (reason !== "item-press") {
			if (REMOVAL_REASONS.has(reason) && next.length < value.length) f.setValue(value.filter((v) => next.includes(v)));
			return;
		}
		const added = next.find((v) => !value.includes(v));
		if (added === CREATE_ROW) create();
		else if (added !== void 0) toggle(added);
		else {
			const removed = value.find((v) => !next.includes(v));
			if (removed !== void 0) toggle(removed);
		}
	};
	const ids = useMemo(() => [...options.map((o) => o.value), ...canCreate ? [CREATE_ROW] : []], [options, canCreate]);
	const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
	return /* @__PURE__ */ jsxs(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: value.length ? value.map(labelOf).join(", ") : void 0 }),
		submitAs: {
			name: f.name,
			value
		},
		children: [
			/* @__PURE__ */ jsxs(Combobox.Root, {
				multiple: true,
				inline: true,
				items: ids,
				itemToStringLabel: (v) => v === CREATE_ROW ? msg.t("picker.create", { value: typed }) : labelOf(v),
				filter: null,
				id: f.id,
				disabled: off,
				value,
				onValueChange: (next, details) => {
					details.cancel();
					changed(next, details.reason);
				},
				inputValue: query,
				onInputValueChange: (next, details) => {
					if (details.reason === "input-change") search(next);
					else if (details.reason === "escape-key") search("");
				},
				autoHighlight: "always",
				children: [
					/* @__PURE__ */ jsxs(Combobox.Chips, {
						className: cn("flex flex-wrap items-center gap-1 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input px-1.5 py-1", f.error && "border-destructive"),
						children: [value.map((v) => /* @__PURE__ */ jsxs(Combobox.Chip, {
							"data-chip": "",
							className: "inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground",
							children: [labelOf(v), /* @__PURE__ */ jsx(Combobox.ChipRemove, {
								disabled: off,
								"aria-label": msg.t("action.removeItem", { name: labelOf(v) }),
								className: "opacity-60 hover:opacity-100",
								children: /* @__PURE__ */ jsx(X, { className: "size-3" })
							})]
						}, v)), /* @__PURE__ */ jsx(Combobox.Input, {
							id: f.id,
							"aria-labelledby": f.labelledBy,
							"aria-expanded": !(options.length === 0 && !canCreate),
							"aria-invalid": f.error ? true : void 0,
							"aria-describedby": describedBy(f.id, f.error, rest.description),
							placeholder: value.length ? void 0 : rest.placeholder ?? msg.t("picker.search"),
							"data-slot": "input",
							className: cn(inputClassName, "h-6 min-w-[8rem] flex-1 border-0 px-1 shadow-none focus-visible:ring-0 focus-visible:inset-shadow-none"),
							onBlur: f.onBlur,
							onFocus: f.onFocus
						})]
					}),
					/* @__PURE__ */ jsx(ResultCount, {
						count: options.length,
						loading: res.loading
					}),
					res.loading ? /* @__PURE__ */ jsxs("p", {
						role: "status",
						className: "mt-1 flex items-center gap-1.5 px-2 py-1 text-[13px] text-muted-foreground",
						children: [
							/* @__PURE__ */ jsx(Loader2, { className: "size-3 animate-spin" }),
							" ",
							msg.t("picker.loading")
						]
					}) : null,
					!res.loading && options.length === 0 && !canCreate ? /* @__PURE__ */ jsx("p", {
						role: "status",
						className: "mt-1 px-2 py-1 text-[13px] text-muted-foreground",
						children: msg.t("picker.noResults")
					}) : null,
					/* @__PURE__ */ jsx(Combobox.List, {
						"aria-labelledby": labelIdOf(f.id),
						hidden: options.length === 0 && !canCreate,
						className: "mt-1 max-h-52 overflow-auto rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] border border-input p-0.5 text-[13px]",
						children: (v) => {
							if (v === CREATE_ROW) return /* @__PURE__ */ jsxs(Combobox.Item, {
								value: v,
								className: "flex cursor-pointer items-center gap-2 rounded px-2 py-1 data-highlighted:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-highlighted:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)] data-highlighted:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-highlighted:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-highlighted:[--row-ink:var(--dk-menu-hl-ink)] data-highlighted:[--row-tint:var(--dk-menu-hl-tint)]",
								children: [creating ? /* @__PURE__ */ jsx(Loader2, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ jsx(Plus, { className: "size-3.5" }), msg.t("picker.create", { value: typed })]
							}, v);
							const o = byValue.get(v);
							const sel = value.includes(v);
							return /* @__PURE__ */ jsxs(Combobox.Item, {
								value: v,
								disabled: atMax && !sel,
								className: cn("flex cursor-pointer items-center gap-2 rounded px-2 py-1 data-highlighted:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-highlighted:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)] data-highlighted:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-highlighted:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-highlighted:[--row-ink:var(--dk-menu-hl-ink)] data-highlighted:[--row-tint:var(--dk-menu-hl-tint)]", atMax && !sel && "opacity-50"),
								children: [
									/* @__PURE__ */ jsx("span", {
										className: cn("grid size-4 place-content-center rounded border border-[color:var(--row-ink,var(--input))]", sel && "border-[color:var(--row-mark,var(--primary))] bg-primary text-primary-foreground"),
										children: sel ? /* @__PURE__ */ jsx(Check, { className: "size-3" }) : null
									}),
									/* @__PURE__ */ jsx("span", {
										className: "flex-1",
										children: o?.label ?? v
									}),
									o?.hint ? /* @__PURE__ */ jsx("span", {
										className: "text-xs text-[color:var(--row-muted,var(--muted-foreground))]",
										children: o.hint
									}) : null
								]
							}, v);
						}
					})
				]
			}),
			hasMore ? /* @__PURE__ */ jsx("button", {
				type: "button",
				disabled: more.loading,
				className: "self-start text-xs text-primary hover:underline disabled:opacity-50",
				onClick: () => void loadMore(),
				children: msg.t(more.loading ? "picker.loading" : "picker.loadMore")
			}) : null,
			createError ? /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-xs text-destructive",
				children: createError
			}) : null
		]
	});
}
//#endregion
export { ASYNC_MULTI_DEBOUNCE_MS, AsyncMultiSelectField };
