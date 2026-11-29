"use client";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useFormState } from "../react/hooks.js";
import { GroupTitle, labelSlotsOf } from "./field-help.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/fields/async-display.tsx
/** Default wait after the last dependency change before loading (ms). */
const ASYNC_DISPLAY_DEBOUNCE_MS = 250;
/** Joins the dependency paths into one effect dependency (a newline never appears in a path). */
const DEPS_KEY_SEPARATOR = "\n";
/** True when a dependency holds nothing to load from. */
const isEmptyDep = (v) => v === void 0 || v === null || v === "";
/**
* Load a value from the current values at `deps` (see the module comment).
* `load` is read at call time, so an inline closure does not reload; only a
* dependency VALUE change does.
*/
function useDependentValue(deps, load, debounceMs = 250) {
	const store = useFormStore();
	const msg = useMessages();
	const key = useFormState((s) => JSON.stringify(deps.map((d) => s.getValue(d) ?? null)));
	const [state, setState] = useState({ status: "idle" });
	const loader = useRef(load);
	useEffect(() => {
		loader.current = load;
	});
	const depsKey = deps.join(DEPS_KEY_SEPARATOR);
	useEffect(() => {
		const paths = depsKey === "" ? [] : depsKey.split(DEPS_KEY_SEPARATOR);
		const values = Object.fromEntries(paths.map((d) => [d, store.getValue(d)]));
		if (paths.some((d) => isEmptyDep(values[d]))) {
			setState({ status: "idle" });
			return;
		}
		const controller = new AbortController();
		setState((s) => ({
			status: "loading",
			value: s.value
		}));
		const timer = setTimeout(() => {
			loader.current(values, { signal: controller.signal }).then((value) => {
				if (!controller.signal.aborted) setState({
					status: "ready",
					value
				});
			}, (err) => {
				if (!controller.signal.aborted) setState({
					status: "error",
					error: err instanceof Error ? err.message : msg.t("display.loadFailed")
				});
			});
		}, debounceMs);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [
		key,
		depsKey,
		store,
		debounceMs,
		msg
	]);
	return state;
}
/** A read-only value loaded from other fields; never part of the form's values (see the module comment). */
function AsyncDisplayField({ label, deps, load, render, empty, debounceMs, className, ...slots }) {
	const msg = useMessages();
	const state = useDependentValue(deps, load, debounceMs);
	const shown = state.status === "idle" ? empty : state.status === "loading" ? msg.t("picker.loading") : state.status === "error" ? null : state.value === void 0 ? null : render ? render(state.value) : String(state.value);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-1 text-[13px]", className),
		"data-async-display": state.status,
		children: [
			label ? /* @__PURE__ */ jsx(GroupTitle, {
				name: deps.join(","),
				label,
				className: "font-medium",
				...labelSlotsOf(slots)
			}) : null,
			/* @__PURE__ */ jsx("output", {
				"aria-live": "polite",
				"aria-busy": state.status === "loading" || void 0,
				className: cn(state.status === "loading" && "text-muted-foreground"),
				children: shown
			}),
			state.status === "error" ? /* @__PURE__ */ jsx("small", {
				role: "alert",
				className: "text-xs text-destructive",
				children: state.error
			}) : null
		]
	});
}
//#endregion
export { ASYNC_DISPLAY_DEBOUNCE_MS, AsyncDisplayField, useDependentValue };
