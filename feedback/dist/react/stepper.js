"use client";
import { canSelectStep, stepStates } from "../core/stepper.js";
import { useControllableState } from "./controllable.js";
import { useMemo, useRef } from "react";
//#region src/react/stepper.ts
/** The stepper model for a wizard: the active step (controlled or not), each step's state and which steps can be selected. */
function useStepper({ count, active: controlled, defaultActive = 0, onActiveChange, navigation = "linear", completed, errors, disabled, finished }) {
	const [active, setRaw] = useControllableState({
		value: controlled,
		defaultValue: defaultActive,
		onChange: onActiveChange
	});
	const latest = useRef(active);
	latest.current = active;
	const setActive = (index) => {
		if (index === latest.current) return;
		latest.current = index;
		setRaw(index);
	};
	const states = useMemo(() => stepStates(count, active, {
		completed,
		errors,
		disabled,
		finished
	}), [
		count,
		active,
		completed,
		errors,
		disabled,
		finished
	]);
	const canSelect = (index) => canSelectStep(index, active, states, navigation);
	return {
		count,
		active,
		states,
		navigation,
		canSelect,
		select: (index) => {
			if (!canSelect(index)) return false;
			setActive(index);
			return true;
		},
		next: () => setActive(Math.min(count - 1, latest.current + 1)),
		back: () => setActive(Math.max(0, latest.current - 1))
	};
}
//#endregion
export { useStepper };
