"use client";
import { MINUTE_MS } from "../core/time.js";
import { toZoned } from "../core/zone.js";
import { useEffect, useState } from "react";
import { useCurrentTime } from "@kitora/primitives/react";
//#region src/react/use-now.ts
/**
* The current wall time in `timeZone`, refreshed every minute (for the now line and "today"). Pass `fixed` to freeze it
* (tests, screenshots). The clock is the one in effect: a HydrationDefaultsProvider's "now" in the server render and the
* hydration pass, the host's after.
*/
function useNow(timeZone, fixed) {
	const clock = useCurrentTime();
	const [, setTick] = useState(0);
	useEffect(() => {
		if (fixed) return;
		const id = window.setInterval(() => setTick((n) => n + 1), MINUTE_MS);
		return () => window.clearInterval(id);
	}, [fixed]);
	return toZoned(fixed ?? new Date(clock), timeZone);
}
//#endregion
export { useNow };
