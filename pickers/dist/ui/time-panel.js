"use client";
import { hourCycleOf, nearestSlot } from "../core/time.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { useTimePanel } from "../react/use-time-panel.js";
import { usePickersMessages } from "./messages.js";
import { CALENDAR_CELL_RADIUS } from "./parts.js";
import { useEffect, useRef } from "react";
import { useHydrated } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { useRoving } from "@kitora/keyboard/roving";
//#region src/ui/time-panel.tsx
/** PageUp/PageDown in the list move by this many minutes' worth of times. */
const MINUTES_PER_HOUR = 60;
/** One option's look, shared by the list and the columns; its height, corner and selected fill follow the language's `calendar` slot. */
const OPTION_CLASS = /* @__PURE__ */ cn("flex h-[var(--dk-calendar-time-h,calc(var(--spacing)*7))] shrink-0 cursor-default items-center px-2 tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", CALENDAR_CELL_RADIUS, "data-[selected]:bg-[color:var(--dk-calendar-selected,var(--primary))] data-[selected]:font-medium data-[selected]:text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))] data-[selected]:hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-selected,var(--primary))_90%,transparent)]", "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground/40 data-[disabled]:line-through data-[disabled]:hover:bg-transparent");
/** Scrolls `list` so `el` sits in its middle. */
function centre(list, el) {
	list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2;
}
/** A preset's text: the catalog's for the built-in ids, else its own label. */
function presetLabel(preset, msg) {
	const builtIn = {
		now: msg.timePresetNow,
		noon: msg.timePresetNoon,
		"end-of-day": msg.timePresetEndOfDay
	};
	return preset.label ?? builtIn[preset.id] ?? preset.id;
}
/** The presets as a row of small buttons; a preset whose time breaks a rule is disabled. */
function TimePresetRow({ presets, onPick }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"aria-label": msg.timePresets,
		"data-slot": "time-presets",
		className: "flex flex-wrap gap-1",
		children: presets.map(({ preset, disabled }) => /* @__PURE__ */ jsx("button", {
			type: "button",
			disabled,
			"data-preset": preset.id,
			onClick: () => onPick(preset.id),
			className: "inline-flex h-6 items-center rounded-md border border-input px-2 text-[12px] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
			children: presetLabel(preset, msg)
		}, preset.id))
	});
}
/** The panel state for a view's props, holding the value when uncontrolled. */
function usePanel(view, props) {
	const { value: controlled, defaultValue = null, onChange, hourCycle, hour12, ...rest } = props;
	const [value, setValue] = useControllableState({
		value: controlled,
		defaultValue
	});
	return useTimePanel({
		...rest,
		view,
		value,
		hourCycle: hourCycle ?? hourCycleOf(hour12),
		onChange: (time, details) => {
			setValue(time);
			onChange?.(time, details);
		}
	});
}
/**
* A time list's own tab stop: in the server's HTML and while the page hydrates the list itself is the stop (0), so the
* scrolling list can be reached and scrolled from the keyboard before the scripts run; once hydrated the roving options
* take over (one option is the stop, the list -1), as they always did.
*/
function useListTabIndex() {
	return useHydrated() ? -1 : 0;
}
/** A scrolling listbox of times (see file header). */
function TimeList({ step, autoFocus, className, presets, ...props }) {
	const msg = usePickersMessages();
	const panel = usePanel("list", {
		...props,
		presets,
		minuteStep: step
	});
	const { slots } = panel;
	const nearest = nearestSlot(slots.map((s) => s.time), props.value ?? props.defaultValue ?? null);
	const startIndex = panel.selectedSlot >= 0 ? panel.selectedSlot : Math.max(0, slots.findIndex((s) => s.time === nearest));
	const minutesPerSlot = panel.precision === "hour" ? MINUTES_PER_HOUR : step ?? 30;
	const { ref: rovingRef, roving } = useRoving({
		orientation: "vertical",
		pageSize: Math.max(1, Math.round(MINUTES_PER_HOUR / minutesPerSlot)),
		disabled: "focusable",
		typeahead: true,
		initial: startIndex,
		onActivate: (index) => panel.selectSlot(index)
	});
	const listRef = useRef(null);
	const setRef = (el) => {
		listRef.current = el;
		rovingRef(el);
	};
	const centred = useRef(false);
	const pendingFocus = useRef(autoFocus ?? false);
	useEffect(() => {
		const list = listRef.current;
		const slot = slots[startIndex];
		if (centred.current || !list || !slot) return;
		const el = list.querySelector(`[data-key="${slot.key}"]`);
		if (!el) return;
		centred.current = true;
		centre(list, el);
	});
	useEffect(() => {
		if (!pendingFocus.current || !roving) return;
		pendingFocus.current = false;
		roving.setActive(startIndex, { focus: true });
	}, [roving, startIndex]);
	const onKey = (e) => {
		if (e.key !== " " || e.defaultPrevented || !roving) return;
		e.preventDefault();
		panel.selectSlot(roving.active());
	};
	const onClick = (e) => {
		const option = e.target instanceof Element ? e.target.closest("[role=option][data-key]") : null;
		const index = option ? slots.findIndex((s) => s.key === option.dataset.key) : -1;
		if (index >= 0) panel.selectSlot(index);
	};
	const listTabIndex = useListTabIndex();
	const list = /* @__PURE__ */ jsx("div", {
		ref: setRef,
		role: "listbox",
		tabIndex: listTabIndex,
		"aria-label": props["aria-label"] ?? msg.times,
		onKeyDown: onKey,
		onClick,
		"data-slot": "time-list",
		className: cn("relative flex h-60 w-28 flex-col gap-px overflow-y-auto overscroll-contain pe-1 text-[13px]", !presets?.length && className),
		children: slots.map((slot) => /* @__PURE__ */ jsx("div", {
			role: "option",
			tabIndex: -1,
			"data-time": slot.time,
			"data-key": slot.key,
			"data-occurrence": slot.occurrence === "only" ? void 0 : slot.occurrence,
			"data-roving-item": "",
			"data-roving-label": slot.label,
			"aria-selected": slot.selected,
			"aria-disabled": slot.disabled || void 0,
			"data-selected": slot.selected || void 0,
			"data-disabled": slot.disabled || void 0,
			className: cn(OPTION_CLASS, "whitespace-nowrap"),
			children: slot.label
		}, slot.key))
	});
	if (!presets?.length) return list;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "time-panel",
		className: cn("flex flex-col gap-1.5", className),
		children: [/* @__PURE__ */ jsx(TimePresetRow, {
			presets: panel.presets,
			onPick: panel.selectPreset
		}), list]
	});
}
/** The column names from the catalog. */
const columnLabel = (unit, msg) => ({
	hour: msg.hours,
	minute: msg.minutes,
	second: msg.seconds,
	dayPeriod: msg.segmentDayPeriod
})[unit];
/** A listbox per unit (see file header). */
function TimeColumns({ autoFocus, className, presets, ...props }) {
	const msg = usePickersMessages();
	const panel = usePanel("columns", {
		...props,
		presets
	});
	const rowRef = useRef(null);
	const onKeyDown = (e) => {
		if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
		const lists = [...rowRef.current?.querySelectorAll("[role=listbox]") ?? []];
		const at = lists.findIndex((l) => l.contains(document.activeElement));
		const target = lists[at + (e.key === "ArrowRight" ? 1 : -1)];
		if (at < 0 || !target) return;
		e.preventDefault();
		(target.querySelector("[role=option][tabindex=\"0\"]") ?? target.querySelector("[aria-selected=true]") ?? target.querySelector("[role=option]"))?.focus();
	};
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": props["aria-label"] ?? msg.time,
		"data-slot": "time-columns",
		className: cn("flex flex-col gap-1.5 text-[13px]", className),
		onKeyDown,
		children: [presets?.length ? /* @__PURE__ */ jsx(TimePresetRow, {
			presets: panel.presets,
			onPick: panel.selectPreset
		}) : null, /* @__PURE__ */ jsx("div", {
			ref: rowRef,
			dir: "ltr",
			className: "flex gap-1",
			children: panel.columns.map((column, i) => /* @__PURE__ */ jsx(TimeColumn, {
				column,
				label: columnLabel(column.unit, msg),
				autoFocus: autoFocus === true && i === 0,
				onPick: (value) => panel.selectColumn(column.unit, value)
			}, column.unit))
		})]
	});
}
/** One column: a roving listbox that keeps its selected option in view. Its own component so each column has its own roving list. */
function TimeColumn({ column, label, autoFocus, onPick }) {
	const { options, selectedIndex } = column;
	const pick = (index) => {
		const option = options[index];
		if (option && !option.disabled) onPick(option.value);
	};
	const { ref: rovingRef, roving } = useRoving({
		orientation: "vertical",
		disabled: "focusable",
		typeahead: true,
		initial: Math.max(0, selectedIndex),
		onActivate: pick
	});
	const listRef = useRef(null);
	const setRef = (el) => {
		listRef.current = el;
		rovingRef(el);
	};
	const pendingFocus = useRef(autoFocus);
	useEffect(() => {
		const list = listRef.current;
		const el = list?.querySelector("[aria-selected=true]");
		if (list && el) centre(list, el);
	}, [selectedIndex]);
	useEffect(() => {
		if (!pendingFocus.current || !roving) return;
		pendingFocus.current = false;
		roving.setActive(Math.max(0, selectedIndex), { focus: true });
	}, [roving, selectedIndex]);
	const onKey = (e) => {
		if (e.key !== " " || e.defaultPrevented || !roving) return;
		e.preventDefault();
		pick(roving.active());
	};
	const onClick = (e) => {
		const option = e.target instanceof Element ? e.target.closest("[role=option][data-index]") : null;
		if (option) pick(Number(option.dataset.index));
	};
	const listTabIndex = useListTabIndex();
	return /* @__PURE__ */ jsx("div", {
		ref: setRef,
		role: "listbox",
		tabIndex: listTabIndex,
		"aria-label": label,
		"data-unit": column.unit,
		onKeyDown: onKey,
		onClick,
		className: cn("relative flex h-60 flex-col gap-px overflow-y-auto overscroll-contain pe-1", column.unit === "dayPeriod" ? "w-14" : "w-11"),
		children: options.map((option, index) => /* @__PURE__ */ jsx("div", {
			role: "option",
			tabIndex: -1,
			"data-value": option.value,
			"data-index": index,
			"data-roving-item": "",
			"data-roving-label": option.label,
			"aria-selected": option.selected,
			"aria-disabled": option.disabled || void 0,
			"data-selected": option.selected || void 0,
			"data-disabled": option.disabled || void 0,
			className: cn(OPTION_CLASS, "justify-center px-1"),
			children: option.label
		}, option.key))
	});
}
//#endregion
export { TimeColumns, TimeList };
