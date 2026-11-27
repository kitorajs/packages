"use client";
import * as React from "react";
//#region src/state/use-controllable.ts
/**
* Controlled-or-uncontrolled state, the `value` / `defaultValue` / `onChange` pattern the other kits use
* (`useControllable` in collections, charts, display and others): a defined `value` wins, otherwise the
* component keeps its own state seeded by `initial`. `null` is a value (a controlled "nothing"), so only
* `undefined` means uncontrolled. `onChange` fires on every set, controlled or not.
*/
/**
* Controlled-or-uncontrolled state: a defined `value` wins, else own state seeded by `initial`; returns the value and a setter that also calls `onChange`.
*/
function useControllable(value, initial, onChange) {
	const [own, setOwn] = React.useState(initial);
	const controlled = value !== void 0;
	const current = controlled ? value : own;
	const latest = React.useRef(onChange);
	latest.current = onChange;
	return [current, React.useCallback((next) => {
		if (!controlled) setOwn(next);
		latest.current?.(next);
	}, [controlled])];
}
//#endregion
export { useControllable };
