"use client";
import { normalizeTimeZone } from "../core/zone.js";
import { buildZoneIndex, canonicalZone, formatZoneTime, groupByRegion, searchZones, zoneClockFormatter, zoneLabel } from "../core/timezone.js";
import { intlTimeZoneSource } from "../core/adapters.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { section } from "@kitora/collections/core";
import { memo, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Combobox, useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { cn } from "@kitora/ui/utils";
import { ChevronDown, GlobeIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { EnsureOverlayUi, Popover, useOverlay } from "@kitora/overlay";
import { Input } from "@kitora/ui/input";
import { VirtualRows, useVirtualHighlight } from "@kitora/collections/ui";
//#region src/ui/timezone-picker.tsx
/** English picker labels (the default). */
const ENGLISH_TIME_ZONE_LABELS = {
	trigger: "Time zone",
	search: "Search city, zone or offset",
	detected: "Detected",
	empty: "No time zones match"
};
/** How often the open list refreshes each zone's local time. */
const CLOCK_TICK_MS = 3e4;
/** Each zone list with every id normalised, kept per list object (the engine's list is one object), so an open maps nothing again. */
const NORMALIZED = /* @__PURE__ */ new WeakMap();
function normalizedZones(zones) {
	let out = NORMALIZED.get(zones);
	if (!out) {
		out = zones.map(normalizeTimeZone);
		NORMALIZED.set(zones, out);
	}
	return out;
}
/** The height of every row of the list (an option's `h-9`; a region heading takes a row too): the virtual window's one row height. */
const ZONE_ROW_HEIGHT = 36;
/**
* A searchable IANA time-zone picker (see file header). The trigger reads
* "Berlin · UTC+02:00"; the list puts the host's detected zone first, then
* every zone grouped by region with its long name, offset and local time now.
*/
function TimeZonePicker({ value: controlled, defaultValue, onChange, locale, zones, zoneSource = intlTimeZoneSource, labels: labelPatch, side = "bottom", align = "start", disabled = false, className, "aria-label": ariaLabel }) {
	const labels = {
		...ENGLISH_TIME_ZONE_LABELS,
		...labelPatch
	};
	const [picked, setValue] = useControllableState({
		value: controlled,
		defaultValue: () => defaultValue,
		onChange: (next) => next !== void 0 && onChange?.(next)
	});
	const hostZone = canonicalZone(useDefaultTimeZone());
	const value = picked ?? (zoneSource === intlTimeZoneSource ? hostZone : zoneSource.detect() ?? hostZone);
	const displayLocale = useDefaultLocale(locale);
	const nowMs = useCurrentTime();
	const current = useMemo(() => zoneLabel(value, displayLocale, new Date(nowMs)), [
		value,
		displayLocale,
		nowMs
	]);
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Popover, {
		name: labels.trigger,
		side,
		align,
		className: "w-[min(24rem,calc(100vw-2rem))] p-0",
		onResult: (r) => {
			if (r.status === "resolved" && r.value !== value) setValue(r.value);
		},
		trigger: /* @__PURE__ */ jsxs(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			disabled,
			"aria-label": `${ariaLabel ?? labels.trigger}: ${current.city} ${current.offsetLabel}`,
			className: cn("justify-between gap-2 font-normal", className),
			"data-slot": "timezone-trigger",
			children: [
				/* @__PURE__ */ jsx(GlobeIcon, {
					size: 14,
					className: "shrink-0 text-muted-foreground"
				}),
				/* @__PURE__ */ jsx(TruncatedText, { children: current.city }),
				/* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground tabular-nums",
					children: current.offsetLabel
				}),
				/* @__PURE__ */ jsx(ChevronDown, {
					size: 14,
					className: "text-muted-foreground"
				})
			]
		}),
		children: /* @__PURE__ */ jsx(PopoverZoneList, {
			value,
			locale,
			zones,
			source: zoneSource,
			labels
		})
	}) });
}
/** The popover body of {@link TimeZonePicker}: the list, resolving the overlay with the picked zone id. */
function PopoverZoneList(props) {
	const ctl = useOverlay();
	return /* @__PURE__ */ jsx(TimeZoneList, {
		...props,
		onSelect: (zone) => ctl.resolve(zone)
	});
}
/** The key of the "Detected" row: the zone repeats under its region, so the two rows need distinct values. */
const DETECTED_PREFIX = "detected:";
/** The zone id a row value stands for. */
const zoneIdOf = (key) => key.startsWith(DETECTED_PREFIX) ? key.slice(9) : key;
/** Whether two row values are the same zone (the chosen zone marks both its rows). */
const sameZone = (a, b) => zoneIdOf(a) === zoneIdOf(b);
/**
* The search box over the grouped zone listbox, without a trigger or overlay:
* the body of {@link TimeZonePicker}, exported so a host with its own surface
* (a form field's popover or bottom sheet) can show the same list. It is the
* primitives' `Combobox` in its `inline` form (a search box in a popover or
* dialog: the input is the search field, the list renders where it is put), so
* the keys (↑ ↓ PageUp PageDown through the rows, Enter chooses, typing filters
* and highlights the first match), the highlight and `aria-activedescendant`
* are the one combobox's; this file keeps the zone index, the grouping, the
* search and the rows' look.
*/
function TimeZoneList({ value, onSelect, locale: localeProp, zones, source = intlTimeZoneSource, labels: labelPatch, listClassName }) {
	const labels = {
		...ENGLISH_TIME_ZONE_LABELS,
		...labelPatch
	};
	const [query, setQuery] = useState("");
	const locale = useDefaultLocale(localeProp);
	const [, setTick] = useState(0);
	const now = new Date(useCurrentTime());
	const rootRef = useRef(null);
	useEffect(() => {
		const t = setInterval(() => setTick((n) => n + 1), CLOCK_TICK_MS);
		return () => clearInterval(t);
	}, []);
	const index = useMemo(() => buildZoneIndex(normalizedZones(zones ?? source.list()), locale), [
		zones,
		source,
		locale
	]);
	const hostZone = canonicalZone(useDefaultTimeZone());
	const detected = useMemo(() => {
		const id = source === intlTimeZoneSource ? hostZone : source.detect();
		return id === null ? null : index.find((z) => z.id === id) ?? null;
	}, [
		index,
		source,
		hostZone
	]);
	const deferredQuery = useDeferredValue(query);
	const filtered = useMemo(() => searchZones(deferredQuery, index), [deferredQuery, index]);
	const groups = useMemo(() => groupByRegion(filtered), [filtered]);
	const showDetected = detected !== null && (deferredQuery === "" || filtered.includes(detected));
	const { rows, keys } = useMemo(() => {
		const keys = [];
		const rows = [];
		const add = (key, z, sectionId) => {
			rows.push({
				kind: "item",
				key,
				item: z,
				level: 1,
				parentId: null,
				sectionId,
				branch: false,
				expanded: false,
				posinset: keys.length + 1,
				setsize: 0,
				index: keys.length
			});
			keys.push(key);
		};
		if (showDetected && detected) {
			rows.push({
				kind: "header",
				key: "\0detected",
				section: section(DETECTED_PREFIX, labels.detected, []),
				first: true
			});
			add(`${DETECTED_PREFIX}${detected.id}`, detected, DETECTED_PREFIX);
		}
		for (const g of groups) {
			rows.push({
				kind: "header",
				key: `\u0000${g.region}`,
				section: section(g.region, g.region, []),
				first: rows.length === 0
			});
			for (const z of g.zones) add(z.id, z, g.region);
		}
		return {
			rows,
			keys
		};
	}, [
		groups,
		detected,
		showDetected,
		labels.detected
	]);
	const virtual = useVirtualHighlight(true, true);
	const scrolledOnOpen = useRef(false);
	useLayoutEffect(() => {
		if (scrolledOnOpen.current) return;
		scrolledOnOpen.current = true;
		const list = rootRef.current?.querySelector("[role=listbox]");
		const at = rows.findIndex((r) => r.kind === "item" && r.item.id === value && !r.key.startsWith(DETECTED_PREFIX));
		if (!list || at < 0) return;
		const view = list.clientHeight || 288;
		list.scrollTop = Math.max(0, at * ZONE_ROW_HEIGHT - (view - ZONE_ROW_HEIGHT) / 2);
	}, [rows, value]);
	return /* @__PURE__ */ jsx("div", {
		ref: rootRef,
		role: "presentation",
		className: "flex flex-col text-[13px]",
		"data-slot": "timezone-list",
		children: /* @__PURE__ */ jsxs(Combobox.Root, {
			inline: true,
			items: keys,
			filter: null,
			virtualized: true,
			onItemHighlighted: (_item, details) => virtual.onHighlight(details),
			itemToStringLabel: (key) => index.find((z) => z.id === zoneIdOf(key))?.city ?? zoneIdOf(key),
			isItemEqualToValue: sameZone,
			value: value === "" ? null : value,
			onValueChange: (next) => {
				if (typeof next === "string") onSelect(zoneIdOf(next));
			},
			inputValue: query,
			onInputValueChange: (next) => setQuery(next),
			autoHighlight: true,
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "border-b border-border p-1.5",
					children: /* @__PURE__ */ jsx(Combobox.Input, {
						render: /* @__PURE__ */ jsx(Input, {
							type: "text",
							className: "h-7 w-full"
						}),
						"aria-label": labels.search,
						placeholder: labels.search
					})
				}),
				/* @__PURE__ */ jsx(Combobox.Empty, {
					className: "px-2 py-3 text-center text-muted-foreground empty:p-0",
					children: labels.empty
				}),
				/* @__PURE__ */ jsx(Combobox.List, {
					"aria-label": labels.trigger,
					className: cn("max-h-80 overflow-y-auto overscroll-contain p-1", listClassName),
					children: /* @__PURE__ */ jsx(ZoneRows, {
						rows,
						total: keys.length,
						value,
						locale,
						nowMs: Math.floor(now.getTime() / 6e4) * 6e4,
						highlight: virtual.highlight
					})
				})
			]
		})
	});
}
/**
* The mounted window of the list: the region headings and the zone options in view. A memo over plain props, so a
* keystroke's first render (the input, with the list still on the old query) skips the rows; the deferred render that
* brings the new rows draws them.
*/
const ZoneRows = /* @__PURE__ */ memo(function ZoneRows({ rows, total, value, locale, nowMs, highlight }) {
	const now = new Date(nowMs);
	return /* @__PURE__ */ jsx(VirtualRows, {
		rows,
		config: { rowHeight: ZONE_ROW_HEIGHT },
		highlight,
		renderRow: (row) => row.kind === "header" ? /* @__PURE__ */ jsx("div", {
			role: "presentation",
			"data-zone-heading": "",
			style: { height: ZONE_ROW_HEIGHT },
			className: "flex items-end px-2 pb-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground",
			children: row.section.label
		}, row.key) : /* @__PURE__ */ jsxs(Combobox.Item, {
			value: row.key,
			index: row.index,
			"aria-setsize": total,
			"aria-posinset": row.index + 1,
			"aria-current": row.item.id === value ? "true" : void 0,
			"data-zone": row.item.id,
			style: { height: ZONE_ROW_HEIGHT },
			className: cn("flex shrink-0 cursor-default items-center gap-2 rounded-md px-2", "data-[highlighted]:bg-muted data-[selected]:bg-muted", row.item.id === value && "text-primary"),
			children: [/* @__PURE__ */ jsxs("span", {
				className: "flex min-w-0 flex-1 flex-col leading-tight",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "font-medium",
					children: row.item.city
				}), /* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "text-[11px] text-muted-foreground",
					children: row.item.longName || row.item.id
				})]
			}), /* @__PURE__ */ jsxs("span", {
				className: "flex shrink-0 flex-col items-end leading-tight tabular-nums",
				children: [/* @__PURE__ */ jsx("span", { children: zoneClockFormatter(row.item.id, locale)?.format(now) ?? formatZoneTime(row.item.id, now, locale) }), /* @__PURE__ */ jsx("span", {
					className: "text-[11px] text-muted-foreground",
					children: row.item.offsetLabel
				})]
			})]
		}, row.key)
	});
});
//#endregion
export { ENGLISH_TIME_ZONE_LABELS, TimeZoneList, TimeZonePicker };
