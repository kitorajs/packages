//#region src/tree/spring.ts
/** Default dwell before a hovered collapsed node opens, ms (Finder and VS Code use roughly half a second to a second). */
const SPRING_DWELL_MS = 600;
const DEFAULT_TIMER = (run, ms) => {
	const handle = setTimeout(run, ms);
	return () => clearTimeout(handle);
};
/** The spring-loading plugin; pass it in `plugins` (engine, `createDomDnd` or `DndProvider`). */
function springLoad(options) {
	const timer = options.timer ?? DEFAULT_TIMER;
	const dwell = options.dwellMs ?? 600;
	return {
		name: "spring-load",
		setup(api) {
			let hovered = null;
			let cancel = null;
			const stop = () => {
				cancel?.();
				cancel = null;
			};
			const onChange = () => {
				const state = api.getState();
				const over = state.phase === "dragging" ? state.over?.id ?? null : null;
				if (over === hovered) return;
				stop();
				hovered = over;
				if (over === null || state.source?.ids.includes(over) || !options.canExpand(over)) return;
				cancel = timer(() => {
					cancel = null;
					if (hovered === over && api.getState().phase === "dragging") options.expand(over);
				}, dwell);
			};
			const unsubscribe = api.subscribe(onChange);
			return () => {
				stop();
				unsubscribe();
			};
		}
	};
}
//#endregion
export { SPRING_DWELL_MS, springLoad };
