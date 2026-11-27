"use client";
import { applyEventChange, removeOccurrence } from "../core/edit.js";
import { useControllable } from "./use-controllable.js";
import { useCallback, useRef } from "react";
//#region src/react/use-event-store.ts
const NO_EVENTS = [];
/** Holds calendar events as controlled or uncontrolled state and folds view edits (drag, resize, delete, create) into them. */
function useEventStore(options) {
	const [events, set] = useControllable({
		value: options.events,
		defaultValue: options.defaultEvents ?? NO_EVENTS,
		onChange: options.onEventsChange
	});
	const latest = useRef(events);
	latest.current = events;
	const commit = useCallback((next) => {
		latest.current = next;
		set(next);
	}, [set]);
	const { timeZone, scope } = options;
	return {
		events,
		set: commit,
		apply: (change, s) => commit(applyEventChange(latest.current, change, {
			timeZone,
			scope: s ?? scope
		})),
		remove: (occurrence, s) => commit(removeOccurrence(latest.current, occurrence, s ?? scope)),
		add: (event) => commit([...latest.current, event])
	};
}
//#endregion
export { useEventStore };
