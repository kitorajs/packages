import { walkNav } from "../core/model.js";
//#region src/keyboard/plugin.ts
/** The plugin's namespace: every command id starts with `sidebar.` (K125). */
const SIDEBAR_PLUGIN = "sidebar";
/** Every fixed command id, by name, so hosts bind or run them without string typos. */
const SIDEBAR_COMMANDS = {
	toggle: "sidebar.toggle",
	focus: "sidebar.focus",
	nextSection: "sidebar.nextSection",
	previousSection: "sidebar.previousSection",
	nextUnread: "sidebar.nextUnread",
	previousUnread: "sidebar.previousUnread",
	collapseAll: "sidebar.collapseAll"
};
/** `sidebar.goTo.<item id>`: the jump command of an item with a `shortcut`. */
const goToCommand = (id) => `sidebar.goTo.${id}`;
/** The context keys the plugin provides (K30), read on demand. */
const SIDEBAR_CONTEXT_KEYS = {
	/** Focus is inside the sidebar panel. */
	focus: "sidebarFocus",
	/** The desktop panel is collapsed (rail or hidden). */
	collapsed: "sidebarCollapsed"
};
const IN_SIDEBAR = SIDEBAR_CONTEXT_KEYS.focus;
/** The default keybindings (plugin layer); the user layer overrides any of them. Item jumps come from the items' `shortcut`. */
const DEFAULT_SIDEBAR_KEYBINDINGS = [
	{
		key: "Mod+B",
		command: SIDEBAR_COMMANDS.toggle
	},
	{
		key: "[",
		command: SIDEBAR_COMMANDS.toggle
	},
	{
		key: "Mod+Shift+E",
		command: SIDEBAR_COMMANDS.focus
	},
	{
		key: "Alt+Shift+ArrowDown",
		command: SIDEBAR_COMMANDS.nextUnread
	},
	{
		key: "Alt+Shift+ArrowUp",
		command: SIDEBAR_COMMANDS.previousUnread
	},
	{
		key: "Mod+Alt+ArrowDown",
		command: SIDEBAR_COMMANDS.nextSection,
		when: IN_SIDEBAR
	},
	{
		key: "Mod+Alt+ArrowUp",
		command: SIDEBAR_COMMANDS.previousSection,
		when: IN_SIDEBAR
	}
];
/** The English command titles the plugin uses when no `messages` are passed. */
const DEFAULT_SIDEBAR_KEYBOARD_MESSAGES = {
	category: "Sidebar",
	toggle: "Toggle sidebar",
	focus: "Focus sidebar",
	nextSection: "Next section",
	previousSection: "Previous section",
	nextUnread: "Next unread",
	previousUnread: "Previous unread",
	collapseAll: "Collapse all folders",
	goTo: (label) => `Go to ${label}`
};
/** True for an item a "next unread" stops at: unread, or with mentions. */
function isUnread(item) {
	return item.badge?.unread === true || (item.badge?.mentions ?? 0) > 0;
}
/**
* The next (or previous) unread item after `fromId` in nav order, wrapping;
* null when nothing is unread. `fromId` null starts from the top.
*/
function nextUnread(sections, fromId, direction) {
	const items = [];
	walkNav(sections, (item) => {
		if (item.href !== void 0 && !item.disabled) items.push(item);
	});
	const n = items.length;
	if (n === 0) return null;
	const at = fromId === null ? -1 : items.findIndex((i) => i.id === fromId);
	for (let step = 1; step <= n; step++) {
		const item = items[at < 0 && direction === -1 ? n - step : ((at + direction * step) % n + n) % n];
		if (item && isUnread(item) && item.id !== fromId) return item;
	}
	return null;
}
/** Focuses the sidebar's current row: the roving item that holds the tab stop, else the first one. */
function focusSidebar(element) {
	if (!element) return false;
	const target = element.querySelector("[data-roving-item][tabindex=\"0\"]") ?? element.querySelector("[data-roving-item]");
	target?.focus();
	return target !== null && element.ownerDocument.activeElement === target;
}
/** Moves focus to the next (or previous) section header in the tree from the focused row. */
function stepSection(element, direction) {
	if (!element) return false;
	const headers = [...element.querySelectorAll("[data-nav-tree] [data-nav-row=\"section\"]")];
	if (headers.length === 0) return false;
	const active = element.ownerDocument.activeElement;
	const position = (el) => active instanceof Node ? active.compareDocumentPosition(el) : 0;
	const target = direction === 1 ? headers.find((h) => position(h) & Node.DOCUMENT_POSITION_FOLLOWING) : headers.toReversed().find((h) => position(h) & Node.DOCUMENT_POSITION_PRECEDING);
	target?.focus();
	return target !== void 0;
}
/**
* The sidebar plugin over one sidebar (`target`, usually built by
* `useSidebarKeyboard`). Install with `keyboard.plugin(sidebarKeyboardPlugin(target))`.
*/
function sidebarKeyboardPlugin(target, options = {}) {
	const m = {
		...DEFAULT_SIDEBAR_KEYBOARD_MESSAGES,
		...options.messages
	};
	const C = SIDEBAR_COMMANDS;
	const spec = (title, run, when) => ({
		title,
		category: m.category,
		...when ? { when } : {},
		run
	});
	const toggle = () => {
		const { store } = target;
		if (target.band() === "desktop") store.dispatch({ type: "toggle" });
		else store.dispatch({
			type: "set-mobile-open",
			open: !store.getState().mobileOpen
		});
		return true;
	};
	const focus = () => {
		const { store } = target;
		if (target.band() === "desktop" && store.getState().collapsed && !focusSidebar(target.element())) {
			store.dispatch({
				type: "set-collapsed",
				collapsed: false
			});
			requestAnimationFrame(() => focusSidebar(target.element()));
			return true;
		}
		if (target.band() !== "desktop" && !store.getState().mobileOpen) {
			store.dispatch({
				type: "set-mobile-open",
				open: true
			});
			return true;
		}
		return focusSidebar(target.element());
	};
	const unread = (direction) => () => {
		const item = nextUnread(target.nav(), target.activeId(), direction);
		if (!item) return false;
		target.navigate(item);
		return true;
	};
	const items = [];
	walkNav(target.nav(), (item) => {
		if (item.shortcut && item.href !== void 0) items.push(item);
	});
	const commands = {
		[C.toggle]: spec(m.toggle, toggle),
		[C.focus]: spec(m.focus, focus),
		[C.nextSection]: spec(m.nextSection, () => stepSection(target.element(), 1), IN_SIDEBAR),
		[C.previousSection]: spec(m.previousSection, () => stepSection(target.element(), -1), IN_SIDEBAR),
		[C.nextUnread]: spec(m.nextUnread, unread(1)),
		[C.previousUnread]: spec(m.previousUnread, unread(-1)),
		[C.collapseAll]: spec(m.collapseAll, () => {
			target.store.dispatch({ type: "collapse-all" });
			return true;
		}),
		...Object.fromEntries(items.map((item) => [goToCommand(item.id), spec(m.goTo(item.label), () => {
			target.navigate(item);
			return true;
		})]))
	};
	const itemBindings = options.itemShortcuts === false ? [] : items.flatMap((item) => item.shortcut ? [{
		key: item.shortcut,
		command: goToCommand(item.id)
	}] : []);
	const context = {
		keys: Object.values(SIDEBAR_CONTEXT_KEYS),
		get(key) {
			const el = target.element();
			switch (key) {
				case SIDEBAR_CONTEXT_KEYS.focus: return el !== null && el.contains(el.ownerDocument.activeElement);
				case SIDEBAR_CONTEXT_KEYS.collapsed: return target.store.getState().collapsed;
				default: return;
			}
		}
	};
	return {
		name: SIDEBAR_PLUGIN,
		commands,
		keybindings: [...options.keybindings ?? DEFAULT_SIDEBAR_KEYBINDINGS, ...itemBindings],
		weight: options.weight,
		context: [context]
	};
}
//#endregion
export { DEFAULT_SIDEBAR_KEYBINDINGS, DEFAULT_SIDEBAR_KEYBOARD_MESSAGES, SIDEBAR_COMMANDS, SIDEBAR_CONTEXT_KEYS, SIDEBAR_PLUGIN, focusSidebar, goToCommand, isUnread, nextUnread, sidebarKeyboardPlugin };
