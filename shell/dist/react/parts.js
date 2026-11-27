"use client";
import { collapseCrumbs } from "../core/breadcrumbs.js";
import { SEARCH_SHORTCUT, ariaKeyShortcuts } from "../core/shortcut.js";
import { useOptionalShell, useShell } from "./context.js";
import { useShortcut } from "./shortcut.js";
import { useSidebar, useSidebarContext } from "@kitora/sidebar";
//#region src/react/parts.ts
const stateOf = (open) => open ? "open" : "closed";
/** The nav toggle: the sidebar panel on desktops, the drawer elsewhere (and in the top-nav layout off desktop). */
function useMenuButton() {
	const api = useSidebar();
	const { panelId, messages } = useSidebarContext();
	const shell = useShell();
	const desktop = api.band === "desktop";
	const open = desktop ? api.mode === "panel" : api.mobileOpen;
	return {
		open,
		desktop,
		props: {
			type: "button",
			onClick: api.toggle,
			"aria-label": shell.regions.drawer ? "Open navigation" : messages.toggle,
			"aria-expanded": open,
			"aria-controls": desktop ? panelId : void 0,
			"data-shell-menu-button": "",
			"data-state": stateOf(open)
		}
	};
}
/** The inspector toggle's props, or null when the shell has no inspector. */
function useInspectorToggle(label = "Details") {
	const shell = useShell();
	if (shell.regions.inspector === null) return null;
	const controls = shell.regions.inspector === "sheet" && !shell.inspectorOpen ? void 0 : shell.inspectorId;
	return {
		type: "button",
		onClick: () => shell.setInspectorOpen(!shell.inspectorOpen),
		"aria-label": label,
		"aria-pressed": shell.inspectorOpen,
		"aria-controls": controls,
		"data-shell-inspector-toggle": "",
		"data-state": stateOf(shell.inspectorOpen)
	};
}
/** The search trigger: icon-only (`compact`) on phones, the chord bound while mounted. */
function useSearchTrigger({ onOpen, shortcut = null, binder, label = "Search" }) {
	const shell = useOptionalShell();
	const chord = shortcut === true ? SEARCH_SHORTCUT : shortcut === false ? null : shortcut;
	useShortcut(chord, onOpen, binder === void 0 ? { title: label } : {
		binder,
		title: label
	});
	const compact = shell?.band === "phone";
	return {
		compact,
		shortcut: chord,
		props: {
			type: "button",
			onClick: onOpen,
			"aria-label": compact ? label : void 0,
			"aria-keyshortcuts": chord ? ariaKeyShortcuts(chord) : void 0,
			"data-shell-search": "",
			"data-compact": compact ? "" : void 0
		}
	};
}
/** The trail to draw, already collapsed for the band. */
function useCrumbs({ items, source, location, max = 4 }) {
	const shell = useOptionalShell();
	const trail = items ?? source?.crumbsFor(location ?? shell?.location ?? "") ?? [];
	return {
		...collapseCrumbs(trail, shell?.band === "phone" ? 1 : max),
		items: trail,
		current: trail[trail.length - 1]
	};
}
//#endregion
export { useCrumbs, useInspectorToggle, useMenuButton, useSearchTrigger };
