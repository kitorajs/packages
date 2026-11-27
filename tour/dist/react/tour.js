"use client";
import { INITIAL_TOUR_STATE, canResume, parseTour, serializeTour, stepApplies, tourProgress, tourReducer } from "../core/tour.js";
import { defaultTargetResolver, revealTarget, waitForTarget } from "../dom/target.js";
import { useStorage } from "./storage.js";
import { useControllable } from "./controllable.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useKeyboardOrLocal } from "@kitora/keyboard";
import { directionOf } from "@kitora/keyboard/roving";
//#region src/react/tour.ts
/** Where the current step's target is: still being looked for, on the page, or not found after the wait. */
const TARGET_STATUSES = [
	"none",
	"pending",
	"found",
	"missing"
];
/** The attribute a tour card carries; keys pressed inside it always belong to the tour. */
const TOUR_CARD_ATTRIBUTE = "data-tour-card";
/** How long a step waits for its target to appear before its `whenMissing` policy applies. */
const DEFAULT_TARGET_WAIT_MS = 1500;
/** Widgets that own their own arrow keys and Escape; a key pressed inside one is theirs, not the tour's. */
const FOREIGN_WIDGETS = "[role=\"menu\"], [role=\"listbox\"], [role=\"dialog\"], [role=\"alertdialog\"], [role=\"combobox\"], [role=\"grid\"], [role=\"tree\"]";
/** True when a key event belongs to some other widget (a menu opened during an interactive step). */
function ownedElsewhere(target) {
	if (!(target instanceof Element)) return false;
	if (target.closest(`[data-tour-card]`) || target.querySelector(`[data-tour-card]`)) return false;
	return target.closest(FOREIGN_WIDGETS) !== null;
}
/** Where keys are going: the focused element, looking through open shadow roots. */
function activeTarget() {
	let el = typeof document === "undefined" ? null : document.activeElement;
	while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
	return el;
}
/**
* The tour's keys and what each does; ← and → move, Escape skips. The arrows follow the reading direction (as React
* Aria's do): → is next and ← is back in left-to-right text, swapped in right-to-left text. `dir` limits a rule to one
* direction, read at the key press, so a `dir` change applies at once.
*/
const TOUR_KEYS = [
	[
		"ArrowRight",
		{ type: "next" },
		"ltr"
	],
	[
		"ArrowLeft",
		{ type: "back" },
		"ltr"
	],
	[
		"ArrowLeft",
		{ type: "next" },
		"rtl"
	],
	[
		"ArrowRight",
		{ type: "back" },
		"rtl"
	],
	["Escape", { type: "skip" }]
];
const TOUR_KEY_TITLES = {
	next: "Tour: next step",
	back: "Tour: previous step",
	skip: "Tour: skip"
};
/** The category the tour's commands show under in a host's cheatsheet or keymap editor. */
const TOUR_KEY_CATEGORY = "Product tour";
/**
* The product tour hook: runs the steps through `tourReducer`, persists progress for Resume, finds and reveals each step's target, follows routes and binds ←, → (swapped in right-to-left text) and Escape.
*/
function useTour(options) {
	const { id, steps, state: controlledState, defaultState = INITIAL_TOUR_STATE, onStateChange, storage: storageOption, resumeOnMount = true, targetWaitMs = DEFAULT_TARGET_WAIT_MS, scrollIntoView = true, keyboard = true } = options;
	const ctx = options.context;
	const storage = useStorage(storageOption);
	const keys = useKeyboardOrLocal({ attach: { capture: true } });
	const [state, setState] = useControllable(controlledState, defaultState, onStateChange);
	const [saved, setSaved] = useState(null);
	const loaded = useRef(false);
	const latest = useRef({
		options,
		state,
		ctx
	});
	latest.current = {
		options,
		state,
		ctx
	};
	const dispatch = useCallback((action) => {
		const { options: o, ctx: c } = latest.current;
		setState((prev) => tourReducer(prev, action, o.steps, c));
	}, [setState]);
	useEffect(() => {
		if (loaded.current) return;
		loaded.current = true;
		const parsed = parseTour(storage.get(id), latest.current.options.steps);
		if (!parsed) return;
		if (canResume(parsed, latest.current.options.steps, latest.current.ctx)) {
			if (resumeOnMount && controlledState === void 0) setState(parsed);
			else setSaved(parsed);
		} else if (controlledState === void 0) setState({
			status: parsed.status,
			index: 0
		});
	}, [
		storage,
		id,
		resumeOnMount,
		controlledState,
		setState
	]);
	useEffect(() => {
		if (loaded.current) storage.set(id, serializeTour(state, latest.current.options.steps));
	}, [
		storage,
		id,
		state
	]);
	const prevStatus = useRef(state.status);
	useEffect(() => {
		const before = prevStatus.current;
		prevStatus.current = state.status;
		if (before !== "running") return;
		const o = latest.current.options;
		if (state.status === "completed") o.onComplete?.();
		if (state.status === "skipped") o.onSkip?.(o.steps[state.index] ?? null);
	}, [state.status, state.index]);
	const running = state.status === "running";
	const step = running ? steps[state.index] ?? null : null;
	const direction = useRef(1);
	const prevIndex = useRef(state.index);
	if (prevIndex.current !== state.index) {
		direction.current = state.index < prevIndex.current ? -1 : 1;
		prevIndex.current = state.index;
	}
	const [target, setTarget] = useState({
		index: -1,
		el: null,
		status: "none"
	});
	const stepId = step?.id ?? null;
	useEffect(() => {
		const o = latest.current.options;
		const s = running ? o.steps[state.index] : void 0;
		if (!s) return void 0;
		o.onStepChange?.(s, state.index);
		const key = s.target ?? null;
		if (key === null) {
			setTarget({
				index: state.index,
				el: null,
				status: "none"
			});
			return;
		}
		setTarget({
			index: state.index,
			el: null,
			status: "pending"
		});
		const abort = new AbortController();
		const r = o.router;
		const resolve = o.resolveTarget ?? defaultTargetResolver;
		(async () => {
			if (s.route && r && !r.isAt(s.route)) await r.navigate(s.route);
			if (abort.signal.aborted) return;
			const el = await waitForTarget(key, resolve, targetWaitMs, abort.signal);
			if (abort.signal.aborted) return;
			if (el) {
				if (scrollIntoView) (latest.current.options.reveal ?? revealTarget)(el);
				setTarget({
					index: state.index,
					el,
					status: "found"
				});
			} else if ((s.whenMissing ?? "center") === "skip") dispatch(direction.current === 1 ? { type: "next" } : { type: "back" });
			else setTarget({
				index: state.index,
				el: null,
				status: "missing"
			});
		})();
		return () => abort.abort();
	}, [
		running,
		stepId,
		state.index,
		targetWaitMs,
		scrollIntoView,
		dispatch
	]);
	const current = target.index === state.index && running ? target : {
		el: null,
		status: step?.target ? "pending" : "none"
	};
	const targetEl = useRef(null);
	targetEl.current = current.el;
	const advanceOn = step?.advanceOn;
	useEffect(() => {
		const el = current.el;
		if (!el || advanceOn !== "target-click") return void 0;
		const onClick = () => dispatch({ type: "next" });
		el.addEventListener("click", onClick);
		return () => el.removeEventListener("click", onClick);
	}, [
		current.el,
		advanceOn,
		dispatch
	]);
	useEffect(() => {
		if (!running || !keyboard) return void 0;
		const source = `tour:${id}`;
		const manifest = {};
		const rules = [];
		const direction = () => directionOf(targetEl.current ?? activeTarget() ?? document.documentElement);
		for (const [key, action, dir] of TOUR_KEYS) {
			const command = `${source}:${action.type}`;
			manifest[command] = {
				title: TOUR_KEY_TITLES[action.type],
				category: TOUR_KEY_CATEGORY,
				enabled: () => !ownedElsewhere(activeTarget()),
				run: () => dispatch(action)
			};
			rules.push(dir ? {
				key,
				command,
				inputs: "smart",
				when: () => direction() === dir
			} : {
				key,
				command,
				inputs: "smart"
			});
		}
		const unregister = keys.register(manifest, source);
		const bound = keys.keymap.add("default", rules, { source });
		return () => {
			bound.dispose();
			unregister();
		};
	}, [
		running,
		keyboard,
		keys,
		id,
		dispatch
	]);
	return {
		id,
		steps,
		state,
		running,
		step,
		progress: useMemo(() => tourProgress(state, steps, ctx), [
			state,
			steps,
			ctx
		]),
		applicable: useMemo(() => steps.flatMap((s, i) => stepApplies(s, ctx) ? [i] : []), [steps, ctx]),
		target: current.el,
		targetStatus: current.status,
		canResume: saved !== null && !running,
		start: (index) => {
			setSaved(null);
			dispatch({
				type: "start",
				index
			});
		},
		next: () => dispatch({ type: "next" }),
		back: () => dispatch({ type: "back" }),
		goTo: (stepId) => dispatch({
			type: "goTo",
			index: steps.findIndex((s) => s.id === stepId)
		}),
		skip: () => dispatch({ type: "skip" }),
		complete: () => dispatch({ type: "complete" }),
		resume: () => {
			if (saved) dispatch({
				type: "restore",
				state: saved
			});
			setSaved(null);
		},
		reset: () => {
			setSaved(null);
			dispatch({ type: "reset" });
			storage.remove(id);
		}
	};
}
//#endregion
export { DEFAULT_TARGET_WAIT_MS, TARGET_STATUSES, TOUR_CARD_ATTRIBUTE, TOUR_KEY_CATEGORY, useTour };
