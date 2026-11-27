"use client";
import * as React from "react";
//#region src/react/useControlled.ts
/** The development warning for a part that switches between controlled and uncontrolled. Chosen once, when the module loads: in production it is a no-op and the message is dead code. */
const useWarnOnSwitch = process.env.NODE_ENV !== "production" ? function useWarnOnSwitchInDevelopment(wasControlled, isControlled, name, state) {
	React.useEffect(() => {
		if (wasControlled !== isControlled) console.error(`kitora: A component is changing the ${wasControlled ? "" : "un"}controlled ${state} state of ${name} to be ${wasControlled ? "un" : ""}controlled. Elements should not switch from uncontrolled to controlled (or vice versa). Decide between using a controlled or uncontrolled ${name} element for the lifetime of the component.`);
	}, [
		wasControlled,
		isControlled,
		name,
		state
	]);
} : function useWarnOnSwitchInProduction() {};
/** The current value and a setter that is a no-op while controlled (the parent decides). */
function useControlled({ controlled, default: defaultValue, name, state = "value" }) {
	const { current: isControlled } = React.useRef(controlled !== void 0);
	const [valueState, setValue] = React.useState(defaultValue);
	const value = isControlled ? controlled : valueState;
	useWarnOnSwitch(isControlled, controlled !== void 0, name, state);
	return [value, React.useCallback((next) => {
		if (!isControlled) setValue(next);
	}, [isControlled])];
}
//#endregion
export { useControlled };
