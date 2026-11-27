"use client";
import { dockKeyboardPlugin } from "./plugin.js";
import { useEffect, useRef } from "react";
import { createRegionNavigator, regionNavigationPlugin, useKeyboard } from "@kitora/keyboard";
//#region src/keyboard/hook.ts
/** Installs `dockKeyboardPlugin(api)` while mounted; a null `api` (the ref before mount) installs nothing. */
function useDockKeyboard(api, options = {}) {
	const kb = useKeyboard();
	const latest = useRef(options);
	latest.current = options;
	const regions = options.regions ?? false;
	useEffect(() => api ? kb.plugin(dockKeyboardPlugin(api, latest.current)) : void 0, [kb, api]);
	useEffect(() => regions ? kb.plugin(regionNavigationPlugin(createRegionNavigator())) : void 0, [kb, regions]);
}
//#endregion
export { useDockKeyboard };
