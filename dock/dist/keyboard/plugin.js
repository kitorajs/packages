import { floatOf, groupOf, parentOf } from "../core/reduce.js";
import { allGroups } from "../core/outline.js";
//#region src/keyboard/plugin.ts
/** The plugin's namespace: every command id starts with `dock.` (K125). */
const DOCK_PLUGIN = "dock";
/** How many numbered group and tool-panel commands exist (Mod+K 1…9, Alt+1…9). */
const DOCK_NUMBERED_COMMANDS = 9;
/** Share of its split one grow / shrink step moves (DK97's keyboard sash, as a command). */
const DOCK_RESIZE_STEP = .05;
/** Every command id, by name, so hosts bind or run them without string typos. */
const DOCK_COMMANDS = {
	closeTab: "dock.closeTab",
	closeAll: "dock.closeAll",
	splitRight: "dock.splitRight",
	splitDown: "dock.splitDown",
	moveTabLeft: "dock.moveTabLeft",
	moveTabRight: "dock.moveTabRight",
	moveTabTo: "dock.moveTabTo",
	maximizeGroup: "dock.maximizeGroup",
	float: "dock.float",
	popout: "dock.popout",
	dockBack: "dock.dockBack",
	toggleSidebar: "dock.toggleSidebar",
	togglePanel: "dock.togglePanel",
	resetLayout: "dock.resetLayout",
	growGroup: "dock.growGroup",
	shrinkGroup: "dock.shrinkGroup",
	nextGroup: "dock.nextGroup",
	previousGroup: "dock.previousGroup"
};
/** `dock.focusGroup.<n>`, 1-based. */
const focusGroupCommand = (n) => `dock.focusGroup.${n}`;
/** `dock.toggleToolPanel.<n>`, 1-based over the borders' views (left, bottom, right, top). */
const toggleToolPanelCommand = (n) => `dock.toggleToolPanel.${n}`;
/** The context keys the plugin provides (K30), read on demand from focus and the layout. */
const DOCK_CONTEXT_KEYS = {
	/** Focus is inside the dock. */
	focus: "dockFocus",
	/** Focus is inside a tab group. */
	groupFocus: "dockGroupFocus",
	/** Focus is on a tab. */
	tabFocus: "dockTabFocus",
	/** A group is maximised. */
	maximized: "dockMaximized",
	/** The layout is locked (edit mode off, DK80). */
	editMode: "dockEditMode",
	/** Focus is inside a floating window. */
	floating: "dockFloating"
};
const IN_DOCK = DOCK_CONTEXT_KEYS.focus;
const IN_TAB = DOCK_CONTEXT_KEYS.tabFocus;
/** The default keybindings (plugin layer, K37, K127); the user layer overrides any of them. */
const DEFAULT_DOCK_KEYBINDINGS = [
	...Array.from({ length: 9 }, (_, i) => ({
		key: `Mod+K ${i + 1}`,
		command: focusGroupCommand(i + 1),
		when: IN_DOCK
	})),
	...Array.from({ length: 9 }, (_, i) => ({
		key: `Alt+${i + 1}`,
		command: toggleToolPanelCommand(i + 1)
	})),
	{
		key: "Alt+W",
		command: DOCK_COMMANDS.closeTab,
		when: IN_DOCK
	},
	{
		key: "Mod+K W",
		command: DOCK_COMMANDS.closeAll,
		when: IN_DOCK
	},
	{
		key: "Mod+\\",
		command: DOCK_COMMANDS.splitRight,
		when: IN_DOCK
	},
	{
		key: "Mod+K Mod+\\",
		command: DOCK_COMMANDS.splitDown,
		when: IN_DOCK
	},
	{
		key: "Mod+Shift+PageUp",
		command: DOCK_COMMANDS.moveTabLeft,
		when: IN_TAB,
		inputs: "allow",
		repeat: "allow"
	},
	{
		key: "Mod+Shift+PageDown",
		command: DOCK_COMMANDS.moveTabRight,
		when: IN_TAB,
		inputs: "allow",
		repeat: "allow"
	},
	{
		key: "Mod+K M",
		command: DOCK_COMMANDS.moveTabTo,
		when: IN_DOCK
	},
	{
		key: "Mod+K Mod+M",
		command: DOCK_COMMANDS.maximizeGroup,
		when: IN_DOCK
	},
	{
		key: "Mod+B",
		command: DOCK_COMMANDS.toggleSidebar
	},
	{
		key: "Mod+J",
		command: DOCK_COMMANDS.togglePanel
	},
	{
		key: "Mod+K =",
		command: DOCK_COMMANDS.growGroup,
		when: IN_DOCK
	},
	{
		key: "Mod+K -",
		command: DOCK_COMMANDS.shrinkGroup,
		when: IN_DOCK
	}
];
/** The English titles of the dock commands; override any of them through `messages`. */
const DEFAULT_DOCK_KEYBOARD_MESSAGES = {
	category: "Layout",
	focusGroup: (n) => `Focus group ${n}`,
	toggleToolPanel: (n) => `Toggle tool panel ${n}`,
	closeTab: "Close tab",
	closeAll: "Close all tabs in group",
	splitRight: "Split right",
	splitDown: "Split down",
	moveTabLeft: "Move tab left",
	moveTabRight: "Move tab right",
	moveTabTo: "Move tab to… (keyboard docking)",
	maximizeGroup: "Maximise or restore group",
	float: "Float tab in a window",
	popout: "Pop tab out into a new browser window",
	dockBack: "Dock floating window back",
	toggleSidebar: "Toggle side bar",
	togglePanel: "Toggle bottom panel",
	resetLayout: "Reset layout",
	growGroup: "Grow group",
	shrinkGroup: "Shrink group",
	nextGroup: "Focus next group",
	previousGroup: "Focus previous group"
};
/** The element focus is on, when it is inside this dock. */
function focusedIn(api) {
	const root = api.element();
	const active = root?.ownerDocument.activeElement ?? null;
	return root && active && root.contains(active) ? active : null;
}
/** The panel a command acts on: the focused tab, else the focused group's active tab, else the active group's. */
function targetPanel(api) {
	const layout = api.getLayout();
	const tab = focusedIn(api)?.closest("[data-dock-tab]")?.getAttribute("data-dock-tab");
	if (tab && layout.panels[tab]) return tab;
	return targetGroup(api, layout)?.active ?? null;
}
function targetGroup(api, layout) {
	const id = focusedIn(api)?.closest("[data-dock-group]")?.getAttribute("data-dock-group") ?? layout.activeGroup;
	const node = id ? layout.nodes[id] : void 0;
	return node?.kind === "group" ? node : null;
}
/** The borders' views in a fixed order (left, bottom, right, top): what Alt+1…9 count. */
function toolViews(layout) {
	return [
		"left",
		"bottom",
		"right",
		"top"
	].flatMap((side) => (layout.borders?.[side]?.panels ?? []).map((panel) => ({
		side,
		panel
	})));
}
/**
* The dock plugin for one dock (`api` from `<Dock ref>` or `useDock()`), or for
* whichever dock a function returns (nested docks: return the focused one).
* Install with `keyboard.plugin(dockKeyboardPlugin(api))`, or `useDockKeyboard`.
*/
function dockKeyboardPlugin(dock, options = {}) {
	const m = {
		...DEFAULT_DOCK_KEYBOARD_MESSAGES,
		...options.messages
	};
	const current = () => typeof dock === "function" ? dock() : dock;
	/** A command over the dock; false (not handled) when there is no dock. */
	const on = (run) => () => {
		const api = current();
		return api ? run(api, api.getLayout()) : false;
	};
	const withPanel = (run) => on((api, layout) => {
		const panel = targetPanel(api);
		return panel === null ? false : run(api, panel, layout);
	});
	const moveBy = (delta) => withPanel((api, panel, layout) => {
		const group = groupOf(layout, panel);
		if (!group) return false;
		const at = group.panels.indexOf(panel);
		const index = Math.min(group.panels.length - 1, Math.max(0, at + delta));
		if (index === at || !api.movePanel(panel, {
			type: "group",
			group: group.id,
			index
		})) return false;
		queueMicrotask(() => void api.focusPanel(panel));
		return true;
	});
	const resizeBy = (delta) => on((api, layout) => {
		const group = targetGroup(api, layout);
		const parent = group ? parentOf(layout, group.id) : null;
		if (!group || !parent) return false;
		const at = parent.children.indexOf(group.id);
		const n = parent.sizes.length;
		const sizes = parent.sizes.map((s, i) => i === at ? s + delta : s - delta / (n - 1));
		if (sizes.some((s) => s <= 0)) return false;
		return api.dispatch({
			type: "resize",
			split: parent.id,
			sizes
		});
	});
	const focusGroupAt = (offset) => on((api, layout) => {
		const groups = allGroups(layout);
		const next = groups[(groups.findIndex((g) => g.id === targetGroup(api, layout)?.id) + offset + groups.length) % groups.length];
		return next?.active ? api.focusPanel(next.active) : false;
	});
	const C = DOCK_COMMANDS;
	const spec = (title, run, when) => ({
		title,
		category: m.category,
		...when ? { when } : {},
		run
	});
	const commands = {
		...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [focusGroupCommand(i + 1), spec(m.focusGroup(i + 1), on((api, layout) => {
			const group = allGroups(layout)[i];
			return group?.active ? api.focusPanel(group.active) : false;
		}))])),
		...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [toggleToolPanelCommand(i + 1), spec(m.toggleToolPanel(i + 1), on((api, layout) => {
			const view = toolViews(layout)[i];
			if (!view) return false;
			const open = layout.borders?.[view.side]?.open === view.panel;
			const ok = api.setBorder(view.side, { open: open ? null : view.panel });
			if (ok && !open) queueMicrotask(() => void api.focusPanel(view.panel));
			return ok;
		}))])),
		[C.closeTab]: spec(m.closeTab, withPanel((api, panel) => api.closePanel(panel))),
		[C.closeAll]: spec(m.closeAll, on(async (api, layout) => {
			const group = targetGroup(api, layout);
			if (!group) return false;
			for (const p of group.panels) await api.closePanel(p);
			return true;
		})),
		[C.splitRight]: spec(m.splitRight, withPanel((api, panel) => api.split(panel, "right"))),
		[C.splitDown]: spec(m.splitDown, withPanel((api, panel) => api.split(panel, "bottom"))),
		[C.moveTabLeft]: spec(m.moveTabLeft, moveBy(-1), IN_TAB),
		[C.moveTabRight]: spec(m.moveTabRight, moveBy(1), IN_TAB),
		[C.moveTabTo]: spec(m.moveTabTo, withPanel((api, panel) => api.startKeyboardDock(panel))),
		[C.maximizeGroup]: spec(m.maximizeGroup, on((api, layout) => {
			const group = targetGroup(api, layout);
			return group ? api.toggleMaximize(group.id) : false;
		})),
		[C.float]: spec(m.float, withPanel((api, panel) => api.float(panel))),
		[C.popout]: spec(m.popout, withPanel((api, panel) => api.popout(panel))),
		[C.dockBack]: spec(m.dockBack, on((api, layout) => {
			const group = targetGroup(api, layout);
			const float = group ? floatOf(layout, group.id) : null;
			return float !== null ? api.dockFloat(float) : false;
		}), DOCK_CONTEXT_KEYS.floating),
		[C.toggleSidebar]: spec(m.toggleSidebar, on((api) => api.toggleBorder("left"))),
		[C.togglePanel]: spec(m.togglePanel, on((api) => api.toggleBorder("bottom"))),
		[C.resetLayout]: spec(m.resetLayout, on((api) => (api.reset(), true))),
		[C.growGroup]: spec(m.growGroup, resizeBy(DOCK_RESIZE_STEP)),
		[C.shrinkGroup]: spec(m.shrinkGroup, resizeBy(-.05)),
		[C.nextGroup]: spec(m.nextGroup, focusGroupAt(1)),
		[C.previousGroup]: spec(m.previousGroup, focusGroupAt(-1))
	};
	const context = {
		keys: Object.values(DOCK_CONTEXT_KEYS),
		get(key) {
			const api = current();
			if (!api) return key === DOCK_CONTEXT_KEYS.focus ? false : void 0;
			const layout = api.getLayout();
			const el = focusedIn(api);
			switch (key) {
				case DOCK_CONTEXT_KEYS.focus: return el !== null;
				case DOCK_CONTEXT_KEYS.groupFocus: return el?.closest("[data-dock-group]") != null;
				case DOCK_CONTEXT_KEYS.tabFocus: return el?.closest("[data-dock-tab]") != null;
				case DOCK_CONTEXT_KEYS.maximized: return (layout.maximized ?? null) !== null;
				case DOCK_CONTEXT_KEYS.editMode: return layout.locked === true;
				case DOCK_CONTEXT_KEYS.floating: return el?.closest("[data-dock-float]") != null;
				default: return;
			}
		}
	};
	return {
		name: DOCK_PLUGIN,
		commands,
		keybindings: options.keybindings ?? DEFAULT_DOCK_KEYBINDINGS,
		weight: options.weight,
		context: [context]
	};
}
//#endregion
export { DEFAULT_DOCK_KEYBINDINGS, DEFAULT_DOCK_KEYBOARD_MESSAGES, DOCK_COMMANDS, DOCK_CONTEXT_KEYS, DOCK_NUMBERED_COMMANDS, DOCK_PLUGIN, DOCK_RESIZE_STEP, dockKeyboardPlugin, focusGroupCommand, toggleToolPanelCommand };
