"use client";
import { dayKey } from "../core/time.js";
import { toZoned } from "../core/zone.js";
import { useMemo } from "react";
import { useCurrentTime, useDefaultTimeZone } from "@kitora/primitives/react";
//#region src/react/use-today-date.ts
/** Midnight of today in `timeZone` (default the zone in effect) as a wall-time Date; stable until the day changes. Key state on its time to start it from the visitor's today. */
function useTodayDate(timeZone) {
	const zone = useDefaultTimeZone(timeZone);
	const key = dayKey(toZoned(new Date(useCurrentTime()), zone));
	return useMemo(() => {
		const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
		return new Date(y, m - 1, d);
	}, [key]);
}
//#endregion
export { useTodayDate };
