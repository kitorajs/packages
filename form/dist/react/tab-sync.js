"use client";
import { connectTabSync } from "../core/tab-sync.js";
import { useEffect, useRef, useState } from "react";
//#region src/react/tab-sync.ts
/**
* Sync this form with its other open tabs (same `name`). Edits flow both ways
* as origin "external" (no echo), field-level last-writer-wins, a new tab
* catches up from the leader, sensitive fields stay local. SSR-safe: nothing
* connects until the effect runs in the browser.
*/
function useTabSync(form, opts) {
	const [state, setState] = useState({
		connected: false,
		leader: false
	});
	const latest = useRef(opts);
	latest.current = opts;
	const { name, enabled = true } = opts;
	useEffect(() => {
		if (!enabled) return;
		const o = latest.current;
		const handle = connectTabSync(form, {
			...o,
			onLeaderChange: (leader) => setState((s) => s.leader === leader ? s : {
				...s,
				leader
			})
		});
		setState({
			connected: handle.connected,
			leader: handle.isLeader()
		});
		return () => {
			handle.disconnect();
			setState({
				connected: false,
				leader: false
			});
		};
	}, [
		form,
		name,
		enabled
	]);
	return state;
}
//#endregion
export { useTabSync };
