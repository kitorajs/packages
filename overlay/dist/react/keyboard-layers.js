"use client";
import { keyboardLayerSource } from "../core/keyboard-layers.js";
import { useOptionalOverlayRuntime } from "./context.js";
import { useMemo } from "react";
//#region src/react/keyboard-layers.ts
/** The overlay stack as a keyboard layer source, stable per stack. */
function useKeyboardLayerSource() {
	const stack = useOptionalOverlayRuntime()?.stack ?? null;
	return useMemo(() => stack ? keyboardLayerSource(stack) : null, [stack]);
}
//#endregion
export { useKeyboardLayerSource };
