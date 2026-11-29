"use client";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, ResultCount, describedBy, labelIdOf } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Combobox } from "@kitora/primitives/react";
import { inputClassName } from "@kitora/ui/input";
import { Button } from "@kitora/ui/button";
//#region src/fields/async-select.tsx
/** Nothing listed (a stable empty list for the combobox while the options load). */
const NO_OPTIONS = [];
/** Joins `dependsOn` paths into one effect dependency. A newline never appears in a field path. */
const DEPS_KEY_SEPARATOR = "\n";
/** A single-value combobox whose options come from a server search, reloaded when the fields it depends on change. */
function AsyncSelectField({ name, loadOptions, dependsOn = [], debounceMs = 250, onStale = "keep", freeText = false, action, ...rest }) {
	const msg = useMessages();
	const store = useFormStore();
	const f = useField(name, fieldOptions(rest, "asyncSelect"));
	const [query, setQuery] = useState("");
	const timer = useRef(void 0);
	const loadRef = useRef(loadOptions);
	useEffect(() => {
		loadRef.current = loadOptions;
	});
	const depsKey = dependsOn.join(DEPS_KEY_SEPARATOR);
	useEffect(() => {
		if (!store.getState(name).active) return;
		const deps = depsKey === "" ? [] : depsKey.split(DEPS_KEY_SEPARATOR);
		store.asyncResource(name, deps, async (parent, { signal, query: q }) => ({ options: await loadRef.current({
			parent,
			query: q ?? "",
			signal
		}) }));
		return () => store.releaseResource(name);
	}, [
		store,
		name,
		depsKey,
		f.active
	]);
	const res = store.getResource(name);
	const options = res.options ?? NO_OPTIONS;
	const [created, setCreated] = useState(null);
	const [acting, setActing] = useState(false);
	const [actionError, setActionError] = useState(void 0);
	const selected = options.find((o) => o.value === f.value) ?? (created !== null && created.value === f.value ? created : void 0);
	const searched = useRef(false);
	const staleTarget = onStale === "keep" ? null : onStale === "clear" ? void 0 : onStale.set;
	const missing = !res.loading && res.error === void 0 && res.options !== void 0 && !freeText && f.value !== void 0 && f.value !== "" && !options.some((o) => o.value === f.value);
	const setValue = f.setValue;
	useEffect(() => {
		if (!missing || searched.current || staleTarget === null || staleTarget === f.value) return;
		setValue(staleTarget);
	}, [
		missing,
		staleTarget,
		f.value,
		setValue
	]);
	const shown = !res.loading && options.length > 0;
	function choose(value) {
		searched.current = false;
		f.setValue(value);
		setQuery("");
	}
	function onSearch(q) {
		setQuery(q);
		if (freeText) f.setValue(options.find((o) => o.label === q)?.value ?? q);
		searched.current = q !== "";
		clearTimeout(timer.current);
		timer.current = setTimeout(() => store.loadResource(name, q), debounceMs);
	}
	async function runAction(run) {
		setActing(true);
		setActionError(void 0);
		try {
			const o = await run();
			setCreated(o);
			choose(o.value);
			store.loadResource(name, void 0, { fresh: true });
		} catch (err) {
			setActionError(err instanceof Error ? err.message : msg.t("picker.createFailed"));
		} finally {
			setActing(false);
		}
	}
	const inputText = selected ? selected.label : freeText ? f.value ?? "" : query;
	const listed = res.loading ? NO_OPTIONS : options;
	const ids = useMemo(() => listed.map((o) => o.value), [listed]);
	const byValue = useMemo(() => new Map(listed.map((o) => [o.value, o])), [listed]);
	const labelOf = (v) => byValue.get(v)?.label ?? (selected !== void 0 && selected.value === v ? selected.label : v);
	const off = rest.disabled || f.disabled;
	return /* @__PURE__ */ jsxs(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating || res.loading,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: [
			/* @__PURE__ */ jsxs(Combobox.Root, {
				inline: true,
				items: ids,
				itemToStringLabel: labelOf,
				filter: null,
				id: f.id,
				disabled: off,
				value: f.value === void 0 || f.value === "" ? null : f.value,
				onValueChange: (next, details) => {
					details.cancel();
					if (details.reason === "item-press" && typeof next === "string") choose(next);
				},
				inputValue: inputText,
				onInputValueChange: (next, details) => {
					if (details.reason === "input-change") onSearch(next);
					else if (details.reason === "escape-key") setQuery("");
				},
				children: [
					/* @__PURE__ */ jsx(Combobox.Input, {
						id: f.id,
						"aria-labelledby": f.labelledBy,
						"aria-expanded": shown,
						"aria-invalid": f.error ? true : void 0,
						"aria-describedby": describedBy(f.id, f.error, rest.description),
						placeholder: rest.placeholder ?? msg.t("picker.search"),
						onBlur: f.onBlur,
						onFocus: f.onFocus,
						"data-slot": "input",
						className: inputClassName
					}),
					/* @__PURE__ */ jsx(ResultCount, {
						count: options.length,
						loading: res.loading
					}),
					res.loading || options.length === 0 ? /* @__PURE__ */ jsx("p", {
						role: "status",
						className: "mt-1 rounded-lg border border-input bg-card px-2 py-1 text-[13px] text-muted-foreground dark:bg-input/20",
						children: msg.t(res.loading ? "picker.loading" : "picker.noResults")
					}) : null,
					/* @__PURE__ */ jsx(Combobox.List, {
						"aria-labelledby": labelIdOf(f.id),
						hidden: res.loading || options.length === 0,
						className: "mt-1 max-h-48 overflow-auto rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] border border-input bg-card p-0.5 text-[13px] dark:bg-input/20",
						children: (value) => {
							const o = byValue.get(value);
							return /* @__PURE__ */ jsxs(Combobox.Item, {
								value,
								className: cn("flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-start hover:bg-accent data-highlighted:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-highlighted:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)] data-highlighted:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-highlighted:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-highlighted:[--row-ink:var(--dk-menu-hl-ink)] data-highlighted:[--row-tint:var(--dk-menu-hl-tint)] data-selected:not-data-highlighted:bg-accent"),
								children: [/* @__PURE__ */ jsx("span", { children: o?.label ?? value }), o?.hint ? /* @__PURE__ */ jsx("span", {
									className: "text-xs text-[color:var(--row-muted,var(--muted-foreground))]",
									children: o.hint
								}) : null]
							}, value);
						}
					})
				]
			}),
			action ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				className: "mt-1 h-7 self-start text-xs",
				disabled: acting || off,
				"aria-busy": acting || void 0,
				onClick: () => void runAction(action.run),
				children: action.label
			}) : null,
			actionError ? /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-xs text-destructive",
				children: actionError
			}) : null
		]
	});
}
//#endregion
export { AsyncSelectField };
