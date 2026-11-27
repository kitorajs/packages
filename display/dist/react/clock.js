"use client";
import { relativeTickMs } from "../core/format.js";
import { useEffect, useState } from "react";
//#region src/react/clock.ts
/**
* The "now" a relative time of `target` (epoch ms; `null` = nothing to track) is measured
* against: `options.now` (or `null` when there is none) until mounted, then, when live, the wall
* clock, re-read every second under a minute away, every minute under an hour, hourly beyond.
* `null` means "no reference yet": draw the absolute form.
*/
function useRelativeClock(target, options = {}) {
	const fixed = options.now === void 0 ? null : typeof options.now === "number" ? options.now : options.now.getTime();
	const live = options.live ?? fixed === null;
	const [clock, setClock] = useState(null);
	useEffect(() => {
		if (!live || target === null) return void 0;
		let timer;
		const tick = () => {
			const now = Date.now();
			setClock(now);
			timer = setTimeout(tick, relativeTickMs(target - now));
		};
		timer = setTimeout(tick, 0);
		return () => clearTimeout(timer);
	}, [live, target]);
	return live && clock !== null ? clock : fixed;
}
//#endregion
export { useRelativeClock };
