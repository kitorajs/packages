"use client";
import { windowsKeyboardPlugin } from "./plugin.js";
import { useEffect, useRef } from "react";
import { createRegionNavigator, regionNavigationPlugin, useKeyboard } from "@kitora/keyboard";
//#region src/keyboard/hook.ts
/**
* Installs `windowsKeyboardPlugin(manager)` on the nearest `KeyboardProvider`
* while mounted (W93). Options are read when the manager or keyboard changes,
* not on every render, so an inline object is fine.
*/
function useWindowsKeyboard(manager, options = {}) {
	const kb = useKeyboard();
	const latest = useRef(options);
	latest.current = options;
	const regions = options.regions ?? false;
	useEffect(() => kb.plugin(windowsKeyboardPlugin(manager, latest.current)), [kb, manager]);
	useEffect(() => regions ? kb.plugin(regionNavigationPlugin(createRegionNavigator({ document: latest.current.document }))) : void 0, [kb, regions]);
}
//#endregion
export { useWindowsKeyboard };
