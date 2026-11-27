"use client";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import * as React from "react";
//#region src/react/useStableCallback.ts
const useLatestEffect = typeof React.useInsertionEffect === "function" ? React.useInsertionEffect : useIsoLayoutEffect;
/** A stable wrapper around `callback` (which may be `undefined`: calling the wrapper then does nothing). */
function useStableCallback(callback) {
	const latest = React.useRef(callback);
	useLatestEffect(() => {
		latest.current = callback;
	});
	return React.useCallback((...args) => latest.current?.(...args), []);
}
//#endregion
export { useStableCallback };
