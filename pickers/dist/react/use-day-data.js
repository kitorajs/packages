"use client";
import { endOfMonth } from "../core/date.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/use-day-data.ts
/** When the hook asks for the visible months: at once, or only while a calendar is attached. */
const DAY_DATA_FETCH = ["always", "attached"];
/** The hook's answer with no loader. */
const DAY_DATA_OFF = {
	enabled: false,
	get: () => void 0,
	loading: false,
	isLoading: () => false,
	error: false,
	retry: () => void 0,
	attach: () => () => void 0
};
const ym = (iso) => iso.slice(0, 7);
/** The async day data for the visible months (see the file header). */
function useDayData({ load, months, key = "", fetch = "always" }) {
	const [cache, setCache] = useState(() => ({
		key,
		months: /* @__PURE__ */ new Map()
	}));
	const current = cache.key === key ? cache : {
		key,
		months: /* @__PURE__ */ new Map()
	};
	if (cache.key !== key) setCache(current);
	/** The latest loader, so an inline function does not reload on every render. */
	const loadRef = useRef(load);
	/** Requests in flight for the current key: month → its abort controller. */
	const inflight = useRef(/* @__PURE__ */ new Map());
	const enabled = load !== void 0;
	const visibleKey = months.map(ym).join(",");
	/** Calendars attached right now (`fetch: "attached"`). */
	const [attached, setAttached] = useState(0);
	const attach = useCallback(() => {
		setAttached((n) => n + 1);
		return () => setAttached((n) => n - 1);
	}, []);
	const active = fetch === "always" || attached > 0;
	useEffect(() => {
		loadRef.current = load;
	});
	useEffect(() => {
		const pending = inflight.current;
		return () => {
			for (const controller of pending.values()) controller.abort();
			pending.clear();
		};
	}, [key]);
	useEffect(() => {
		const loader = loadRef.current;
		if (!loader || !active) return;
		const started = [];
		for (const month of visibleKey.split(",")) {
			if (current.months.has(month) || inflight.current.has(month)) continue;
			const controller = new AbortController();
			inflight.current.set(month, controller);
			started.push(month);
			const settle = (entry) => {
				if (controller.signal.aborted) return;
				if (inflight.current.get(month) === controller) inflight.current.delete(month);
				setCache((prev) => prev.key !== key ? prev : {
					key,
					months: new Map(prev.months).set(month, entry)
				});
			};
			const first = `${month}-01`;
			loader({
				start: first,
				end: endOfMonth(first)
			}, controller.signal).then((data) => settle({
				status: "ready",
				data
			}), (error) => settle({
				status: "error",
				error
			}));
		}
		if (started.length > 0) setCache((prev) => prev.key !== key ? prev : {
			key,
			months: started.reduce((m, month) => m.has(month) ? m : m.set(month, { status: "loading" }), new Map(prev.months))
		});
	}, [
		visibleKey,
		key,
		current.months,
		enabled,
		active
	]);
	if (!enabled) return {
		...DAY_DATA_OFF,
		attach
	};
	const entryOf = (iso) => current.months.get(ym(iso));
	const isLoading = (month) => {
		const entry = entryOf(month);
		return entry === void 0 || entry.status === "loading";
	};
	return {
		enabled,
		get: (iso) => {
			const entry = entryOf(iso);
			return entry?.status === "ready" ? entry.data[iso] : void 0;
		},
		loading: months.some(isLoading),
		isLoading,
		error: months.some((m) => entryOf(m)?.status === "error"),
		retry: () => setCache((prev) => {
			const kept = new Map([...prev.months].filter(([, entry]) => entry.status !== "error"));
			return {
				key: prev.key,
				months: kept
			};
		}),
		attach
	};
}
//#endregion
export { DAY_DATA_FETCH, DAY_DATA_OFF, useDayData };
