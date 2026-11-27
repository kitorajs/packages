"use client";
import { matchActive } from "../core/match.js";
import { useSidebarContext } from "../react/context.js";
import { sidebarKeyboardPlugin } from "./plugin.js";
import { useEffect, useRef } from "react";
import { createRegionNavigator, mountSkipLinks, regionNavigationPlugin, useKeyboard } from "@kitora/keyboard";
//#region src/keyboard/hook.ts
/** Installs `sidebarKeyboardPlugin` for this provider's sidebar over `nav` while mounted. */
function useSidebarKeyboard(nav, options) {
	const kb = useKeyboard();
	const { store, panelId, band, location } = useSidebarContext();
	const latest = useRef({
		nav,
		options,
		band,
		location
	});
	latest.current = {
		nav,
		options,
		band,
		location
	};
	const shortcuts = shortcutKey(nav);
	useEffect(() => {
		const target = {
			store,
			nav: () => latest.current.nav,
			element: () => typeof document === "undefined" ? null : document.getElementById(panelId),
			band: () => latest.current.band,
			activeId: () => matchActive(latest.current.nav, latest.current.location)?.id ?? null,
			navigate: (item) => latest.current.options.navigate(item)
		};
		return kb.plugin(sidebarKeyboardPlugin(target, latest.current.options));
	}, [
		kb,
		store,
		panelId,
		shortcuts
	]);
	const regions = options.regions ?? false;
	const skipLinks = options.skipLinks ?? false;
	useEffect(() => {
		if (!regions && !skipLinks) return void 0;
		const navigator = createRegionNavigator();
		const removePlugin = regions ? kb.plugin(regionNavigationPlugin(navigator)) : void 0;
		const layout = document.getElementById(panelId)?.closest("[data-sidebar-layout]");
		const links = skipLinks && layout ? mountSkipLinks(navigator, { parent: layout }) : null;
		return () => {
			links?.detach();
			removePlugin?.();
			navigator.detach();
		};
	}, [
		kb,
		panelId,
		regions,
		skipLinks
	]);
}
/** The nav's item shortcuts as one string (`id=G I;…`), so an effect re-runs only when they change. */
function shortcutKey(nav) {
	const out = [];
	const walk = (items) => {
		for (const item of items) {
			if (item.shortcut) out.push(`${item.id}=${item.shortcut}`);
			if (item.children) walk(item.children);
		}
	};
	for (const section of nav) walk(section.items);
	return out.join(";");
}
//#endregion
export { useSidebarKeyboard };
