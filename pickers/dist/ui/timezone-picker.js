"use client";
import { isFixedOffsetZone, normalizeTimeZone } from "../core/zone.js";
import { buildZoneIndex, canonicalZone, formatZoneTime, groupByRegion, searchZones, zoneLabel } from "../core/timezone.js";
import { intlTimeZoneSource } from "../core/adapters.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { Combobox, useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { ChevronDown, GlobeIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { EnsureOverlayUi, Popover, useOverlay } from "@kitora/overlay";
import { Input } from "@kitora/ui/input";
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
				/* @__PURE__ */ jsx("span", {
					className: "truncate",
					children: current.city
				}),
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
	const index = useMemo(() => buildZoneIndex((zones ?? source.list()).map(normalizeTimeZone), locale), [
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
	const clocks = useMemo(() => new Map(index.filter((z) => !isFixedOffsetZone(z.id)).map((z) => [z.id, new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: "2-digit",
		timeZone: z.id
	})])), [index, locale]);
	const filtered = useMemo(() => searchZones(query, index), [query, index]);
	const groups = useMemo(() => groupByRegion(filtered), [filtered]);
	const showDetected = detected !== null && (query === "" || filtered.includes(detected));
	const keys = useMemo(() => {
		const out = showDetected && detected ? [`${DETECTED_PREFIX}${detected.id}`] : [];
		for (const g of groups) for (const z of g.zones) out.push(z.id);
		return out;
	}, [
		groups,
		detected,
		showDetected
	]);
	useEffect(() => {
		const root = rootRef.current;
		const chosen = root?.querySelector("[role=option][aria-current]");
		for (let node = chosen?.parentElement; chosen && root && node && root.contains(node); node = node.parentElement) {
			if (node.scrollHeight <= node.clientHeight) continue;
			const row = chosen.getBoundingClientRect();
			const box = node.getBoundingClientRect();
			if (row.top < box.top || row.bottom > box.bottom) node.scrollTop += row.top - box.top - (box.height - row.height) / 2;
			break;
		}
	}, []);
	const renderOption = (key, z) => {
		const selected = z.id === value;
		return /* @__PURE__ */ jsxs(Combobox.Item, {
			value: key,
			"aria-current": selected ? "true" : void 0,
			"data-zone": z.id,
			className: cn("flex h-9 cursor-default items-center gap-2 rounded-md px-2 [contain-intrinsic-size:auto_2.25rem] [content-visibility:auto]", "data-[highlighted]:bg-muted data-[selected]:bg-muted", selected && "text-primary"),
			children: [/* @__PURE__ */ jsxs("span", {
				className: "flex min-w-0 flex-1 flex-col leading-tight",
				children: [/* @__PURE__ */ jsx("span", {
					className: "truncate font-medium",
					children: z.city
				}), /* @__PURE__ */ jsx("span", {
					className: "truncate text-[11px] text-muted-foreground",
					children: z.longName || z.id
				})]
			}), /* @__PURE__ */ jsxs("span", {
				className: "flex shrink-0 flex-col items-end leading-tight tabular-nums",
				children: [/* @__PURE__ */ jsx("span", { children: clocks.get(z.id)?.format(now) ?? formatZoneTime(z.id, now, locale) }), /* @__PURE__ */ jsx("span", {
					className: "text-[11px] text-muted-foreground",
					children: z.offsetLabel
				})]
			})]
		}, key);
	};
	return /* @__PURE__ */ jsx("div", {
		ref: rootRef,
		role: "presentation",
		className: "flex flex-col text-[13px]",
		"data-slot": "timezone-list",
		children: /* @__PURE__ */ jsxs(Combobox.Root, {
			inline: true,
			items: keys,
			filter: null,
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
				/* @__PURE__ */ jsxs(Combobox.List, {
					"aria-label": labels.trigger,
					className: cn("max-h-80 overflow-y-auto overscroll-contain p-1", listClassName),
					children: [showDetected && detected ? /* @__PURE__ */ jsxs(Combobox.Group, {
						"aria-label": labels.detected,
						children: [/* @__PURE__ */ jsx(Combobox.GroupLabel, {
							className: "px-2 pt-1 pb-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground",
							children: labels.detected
						}), renderOption(`${DETECTED_PREFIX}${detected.id}`, detected)]
					}) : null, groups.map((g) => /* @__PURE__ */ jsxs(Combobox.Group, {
						"aria-label": g.region,
						children: [/* @__PURE__ */ jsx(Combobox.GroupLabel, {
							className: "sticky top-0 z-[1] bg-popover px-2 pt-1.5 pb-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground",
							children: g.region
						}), g.zones.map((z) => renderOption(z.id, z))]
					}, g.region))]
				})
			]
		})
	});
}
//#endregion
export { ENGLISH_TIME_ZONE_LABELS, TimeZoneList, TimeZonePicker };
