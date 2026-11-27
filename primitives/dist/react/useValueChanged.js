"use client";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useStableCallback } from "./useStableCallback.js";
import * as React from "react";
//#region src/react/useValueChanged.ts
/** Calls `onChange` with the previous value after every commit in which `value` differs from the last commit's. */
function useValueChanged(value, onChange) {
	const valueRef = React.useRef(value);
	const onChangeCallback = useStableCallback(onChange);
	useIsoLayoutEffect(() => {
		if (valueRef.current === value) return;
		onChangeCallback(valueRef.current);
	}, [value, onChangeCallback]);
	useIsoLayoutEffect(() => {
		valueRef.current = value;
	}, [value]);
}
//#endregion
export { useValueChanged };
