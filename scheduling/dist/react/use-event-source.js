"use client";
import { useEffect, useState } from "react";
//#region src/react/use-event-source.ts
/** The load states an event source can be in. */
const SOURCE_STATUSES = [
	"idle",
	"loading",
	"error"
];
const IDLE = {
	events: [],
	status: "idle",
	error: void 0
};
/** Loads `range` from `source`; pass `undefined` for either to load nothing. Keep `source` stable (memoise it). */
function useEventSource(source, range) {
	const [state, setState] = useState(IDLE);
	const start = range?.start.getTime();
	const end = range?.end.getTime();
	const timeZone = range?.timeZone;
	useEffect(() => {
		if (!source || start === void 0 || end === void 0 || timeZone === void 0) return;
		const controller = new AbortController();
		const settle = (next) => {
			if (!controller.signal.aborted) setState((prev) => ({
				...prev,
				...next
			}));
		};
		setState((prev) => ({
			...prev,
			status: "loading",
			error: void 0
		}));
		Promise.resolve().then(() => source.load({
			start: new Date(start),
			end: new Date(end),
			timeZone
		}, controller.signal)).then((events) => settle({
			events,
			status: "idle"
		}), (error) => settle({
			status: "error",
			error
		}));
		return () => controller.abort();
	}, [
		source,
		start,
		end,
		timeZone
	]);
	return state;
}
//#endregion
export { SOURCE_STATUSES, useEventSource };
