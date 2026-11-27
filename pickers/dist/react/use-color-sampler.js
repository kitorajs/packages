"use client";
import { normalizeHex } from "../core/color.js";
import { browserEyeDropper } from "../dom/eyedropper.js";
import { useSyncExternalStore } from "react";
//#region src/react/use-color-sampler.ts
const noSubscribe = () => () => {};
/** Default accessible name of a sampler button. */
const DEFAULT_SAMPLER_LABEL = "Pick a colour from the screen";
/** Wraps a sampler (default the browser EyeDropper) for a button (see file header). */
function useColorSampler(sampler = browserEyeDropper) {
	return {
		supported: useSyncExternalStore(noSubscribe, sampler.isSupported, () => false),
		label: sampler.label ?? "Pick a colour from the screen",
		sample: async () => {
			const picked = await sampler.sample();
			return picked === null ? null : normalizeHex(picked);
		}
	};
}
//#endregion
export { DEFAULT_SAMPLER_LABEL, useColorSampler };
