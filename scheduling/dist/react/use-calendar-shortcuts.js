"use client";
import { useEffect, useRef, useState } from "react";
import { elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
import { directionOf } from "@kitora/keyboard/roving";
//#region src/react/use-calendar-shortcuts.ts
/** The default key per view; a host passes its own map to rebind or drop one. */
const VIEW_SHORTCUTS = {
	month: "M",
	week: "W",
	day: "D",
	agenda: "A",
	timeline: "R"
};
/** Command ids, stable so a host can rebind them through its keymap. */
const CALENDAR_COMMANDS = {
	today: "calendar.today",
	prev: "calendar.prev",
	next: "calendar.next",
	view: (v) => `calendar.view.${v}`
};
/** Where an event tile is focused, ←/→ belong to it (Alt+arrows move it), not to the calendar. */
const EVENT_SELECTOR = "[data-sched-event]";
let nextScope = 0;
/** Binds the calendar's shortcuts while `host` holds focus. */
function useCalendarShortcuts(host, actions, options = {}) {
	const keyboard = useKeyboardOrLocal();
	const [scope] = useState(() => `scheduling-${++nextScope}`);
	const viewKeys = {
		...VIEW_SHORTCUTS,
		...options.viewKeys
	};
	const latest = useRef({
		actions,
		viewKeys
	});
	latest.current = {
		actions,
		viewKeys
	};
	const { enabled = true } = options;
	const signature = `${actions.views.join(",")}|${actions.views.map((v) => viewKeys[v]).join(",")}`;
	useEffect(() => {
		const el = host.current;
		if (!enabled || !el) return void 0;
		const inScope = scopeWhen(scope);
		const notOnEvent = (ctx) => ctx.get(inScope) === true && !(document.activeElement instanceof Element && document.activeElement.closest(EVENT_SELECTOR));
		const run = (fn) => () => fn(latest.current.actions);
		const manifest = {
			[CALENDAR_COMMANDS.today]: {
				title: "Go to today",
				category: "Calendar",
				run: run((a) => a.today())
			},
			[CALENDAR_COMMANDS.prev]: {
				title: "Previous range",
				category: "Calendar",
				run: run((a) => a.prev())
			},
			[CALENDAR_COMMANDS.next]: {
				title: "Next range",
				category: "Calendar",
				run: run((a) => a.next())
			}
		};
		const rtl = () => directionOf(el) === "rtl";
		const notOnEventLtr = (ctx) => notOnEvent(ctx) && !rtl();
		const notOnEventRtl = (ctx) => notOnEvent(ctx) && rtl();
		const rules = [
			{
				key: "T",
				command: CALENDAR_COMMANDS.today,
				when: inScope
			},
			{
				key: "ArrowLeft",
				command: CALENDAR_COMMANDS.prev,
				when: notOnEventLtr
			},
			{
				key: "ArrowRight",
				command: CALENDAR_COMMANDS.next,
				when: notOnEventLtr
			},
			{
				key: "ArrowRight",
				command: CALENDAR_COMMANDS.prev,
				when: notOnEventRtl
			},
			{
				key: "ArrowLeft",
				command: CALENDAR_COMMANDS.next,
				when: notOnEventRtl
			}
		];
		for (const v of latest.current.actions.views) {
			const key = latest.current.viewKeys[v];
			if (!key) continue;
			manifest[CALENDAR_COMMANDS.view(v)] = {
				title: `${v[0]?.toUpperCase() ?? ""}${v.slice(1)} view`,
				category: "Calendar",
				run: run((a) => a.setView(v))
			};
			rules.push({
				key,
				command: CALENDAR_COMMANDS.view(v),
				when: inScope
			});
		}
		const unscope = elementScope(el, scope);
		const unregister = keyboard.register(manifest, "scheduling");
		const keys = keyboard.keymap.add("default", rules, { source: "scheduling" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
		};
	}, [
		keyboard,
		host,
		scope,
		enabled,
		signature
	]);
}
//#endregion
export { CALENDAR_COMMANDS, VIEW_SHORTCUTS, useCalendarShortcuts };
