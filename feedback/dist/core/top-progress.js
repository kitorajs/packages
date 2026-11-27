//#region src/core/top-progress.ts
/** Trickling slows toward this value and the bar only passes it in small steps. */
const TRICKLE_CEILING = 90;
/** The highest value while loading: only `done()` or `set(100)` fills the bar. */
const MAX_LOADING_VALUE = 99;
/** Where the bar starts when nothing else says, so it is visible at once. */
const START_VALUE = 8;
/** The smallest trickle step, so a bar past the ceiling still moves a little. */
const MIN_TRICKLE_STEP = .5;
/** Default step of `increment` and `decrement`. */
const DEFAULT_STEP = 10;
const IDLE = {
	value: 0,
	phase: "idle"
};
const clamp = (value, max = 100) => Math.min(max, Math.max(0, Number.isFinite(value) ? value : 0));
/** The next trickle value: a tenth of the way to the ceiling, at least `MIN_TRICKLE_STEP`, never past `MAX_LOADING_VALUE`. */
function trickleStep(value) {
	return Math.min(99, value + Math.max(MIN_TRICKLE_STEP, (90 - value) / 10));
}
const realTimer = {
	setTimeout: (run, ms) => globalThis.setTimeout(run, ms),
	clearTimeout: (handle) => globalThis.clearTimeout(handle)
};
/** A top progress store; `topProgress` is the shared default one. */
function createTopProgress({ initial = 0, trickle = true, stepInterval = 500, fadeMs = 500, timer = realTimer } = {}) {
	let state = IDLE;
	let trickleHandle = null;
	let fadeHandle = null;
	const listeners = /* @__PURE__ */ new Set();
	const emit = (next) => {
		if (next.value === state.value && next.phase === state.phase) return;
		state = next;
		for (const listener of listeners) listener();
	};
	const stopTrickle = () => {
		if (trickleHandle !== null) timer.clearTimeout(trickleHandle);
		trickleHandle = null;
	};
	const stopFade = () => {
		if (fadeHandle !== null) timer.clearTimeout(fadeHandle);
		fadeHandle = null;
	};
	const scheduleTrickle = () => {
		stopTrickle();
		if (!trickle) return;
		trickleHandle = timer.setTimeout(() => {
			trickleHandle = null;
			if (state.phase !== "loading") return;
			emit({
				value: trickleStep(state.value),
				phase: "loading"
			});
			scheduleTrickle();
		}, stepInterval);
	};
	/** Loading at `value`, trickling on from there. */
	const loadingAt = (value) => {
		stopFade();
		emit({
			value: clamp(value, 99),
			phase: "loading"
		});
		if (trickleHandle === null) scheduleTrickle();
	};
	const done = () => {
		if (state.phase !== "loading") return;
		stopTrickle();
		emit({
			value: 100,
			phase: "done"
		});
		fadeHandle = timer.setTimeout(() => {
			fadeHandle = null;
			emit(IDLE);
		}, fadeMs);
	};
	return {
		start: () => {
			if (state.phase === "loading") return;
			const first = initial > 0 ? initial : trickle ? trickleStep(0) : 8;
			loadingAt(first);
		},
		set: (value) => {
			if (clamp(value) >= 100) {
				if (state.phase !== "loading") loadingAt(99);
				done();
				return;
			}
			loadingAt(value);
		},
		increment: (by = DEFAULT_STEP) => loadingAt((state.phase === "loading" ? state.value : 0) + by),
		decrement: (by = DEFAULT_STEP) => {
			if (state.phase !== "loading") return;
			loadingAt(state.value - by);
		},
		done,
		reset: () => {
			stopTrickle();
			stopFade();
			emit(IDLE);
		},
		subscribe: (listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		getState: () => state
	};
}
/** The shared store: `topProgress.start()` from anywhere shows the `<TopProgress />` that follows it. */
const topProgress = createTopProgress();
//#endregion
export { MAX_LOADING_VALUE, START_VALUE, TRICKLE_CEILING, createTopProgress, topProgress, trickleStep };
