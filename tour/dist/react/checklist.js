"use client";
import { INITIAL_CHECKLIST_STATE, checklistProgress, checklistReducer, parseChecklist, serializeChecklist } from "../core/checklist.js";
import { useStorage } from "./storage.js";
import { useControllable } from "./controllable.js";
import { useCallback, useEffect, useMemo, useRef } from "react";
//#region src/react/checklist.ts
/** The onboarding checklist with persisted, controlled-or-uncontrolled state; calls `onComplete` once when the last required task is ticked. */
function useChecklist({ id, items, state: controlled, defaultState = INITIAL_CHECKLIST_STATE, onStateChange, onComplete, storage: storageOption }) {
	const storage = useStorage(storageOption);
	const [state, setState] = useControllable(controlled, defaultState, onStateChange);
	const loaded = useRef(false);
	useEffect(() => {
		if (loaded.current) return;
		loaded.current = true;
		const saved = parseChecklist(storage.get(id));
		if (saved && controlled === void 0) setState(saved);
	}, [
		storage,
		id,
		controlled,
		setState
	]);
	useEffect(() => {
		if (loaded.current) storage.set(id, serializeChecklist(state));
	}, [
		storage,
		id,
		state
	]);
	const progress = useMemo(() => checklistProgress(items, state), [items, state]);
	const wasComplete = useRef(null);
	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;
	useEffect(() => {
		if (wasComplete.current === false && progress.complete) onCompleteRef.current?.();
		wasComplete.current = progress.complete;
	}, [progress.complete]);
	const dispatch = useCallback((action) => setState((prev) => checklistReducer(prev, action)), [setState]);
	return {
		items,
		state,
		progress,
		isDone: (itemId) => state.done.includes(itemId),
		dispatch,
		complete: (itemId) => dispatch({
			type: "complete",
			id: itemId
		}),
		toggle: (itemId) => dispatch({
			type: "toggle",
			id: itemId
		}),
		setCollapsed: (collapsed) => dispatch({
			type: "collapse",
			collapsed
		}),
		dismiss: () => dispatch({ type: "dismiss" }),
		restore: () => dispatch({ type: "restore" }),
		reset: () => dispatch({ type: "reset" })
	};
}
//#endregion
export { useChecklist };
