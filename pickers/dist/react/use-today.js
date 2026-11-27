"use client";
import { todayIso } from "../core/date.js";
import { useCurrentTime, useDefaultTimeZone } from "@kitora/primitives/react";
//#region src/react/use-today.ts
/** Today in `timeZone` (default the zone in effect), from the clock in effect. Key state on it to start it from the visitor's today after hydration. */
function useToday(timeZone) {
	const zone = useDefaultTimeZone(timeZone);
	const nowMs = useCurrentTime();
	return todayIso(zone, new Date(nowMs));
}
//#endregion
export { useToday };
