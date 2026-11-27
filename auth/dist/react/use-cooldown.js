"use client";
import { useCallback, useEffect, useState } from "react";
//#region src/react/use-cooldown.ts
/** A resend cooldown that ticks once a second while running; `initial` seconds start it already running. */
function useCooldown(initial = 0) {
	const [until, setUntil] = useState(() => initial > 0 ? Date.now() + initial * 1e3 : 0);
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		if (until <= now) return;
		const id = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(id);
	}, [until, now]);
	const start = useCallback((seconds) => {
		const t = Date.now();
		setNow(t);
		setUntil(t + seconds * 1e3);
	}, []);
	const remaining = Math.max(0, Math.ceil((until - now) / 1e3));
	return {
		remaining,
		active: remaining > 0,
		start
	};
}
/** A clock that re-renders every `intervalMs` (relative times in lists). */
function useNow(intervalMs = 3e4) {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), intervalMs);
		return () => clearInterval(id);
	}, [intervalMs]);
	return now;
}
//#endregion
export { useCooldown, useNow };
