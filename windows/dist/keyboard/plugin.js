import { KEYBOARD_REGION_ATTR, TASKBAR_REGION } from "../core/vocabulary.js";
import { createPoliteAnnouncer } from "./announce.js";
import { DEFAULT_WINDOWS_KEYBOARD_MESSAGES } from "./messages.js";
import { ariaKeyShortcuts } from "@kitora/keyboard";
//#region src/keyboard/plugin.ts
/** The plugin's namespace: every command id starts with `window.` (K125). */
const WINDOW_PLUGIN = "window";
/** Every command id, by name, so hosts bind or run them without string typos. */
const WINDOW_COMMANDS = {
	move: "window.move",
	resize: "window.resize",
	snapLeft: "window.snapLeft",
	snapRight: "window.snapRight",
	snapTop: "window.snapTop",
	snapBottom: "window.snapBottom",
	snapTopLeft: "window.snapTopLeft",
	snapTopRight: "window.snapTopRight",
	snapBottomLeft: "window.snapBottomLeft",
	snapBottomRight: "window.snapBottomRight",
	maximize: "window.maximize",
	minimize: "window.minimize",
	restore: "window.restore",
	restoreOrMinimize: "window.restoreOrMinimize",
	toggleMaximize: "window.toggleMaximize",
	close: "window.close",
	cycle: "window.cycle",
	cyclePrevious: "window.cyclePrevious",
	focusTaskbar: "window.focusTaskbar",
	systemMenu: "window.systemMenu",
	showDesktop: "window.showDesktop",
	cascade: "window.cascade",
	tile: "window.tile"
};
/** The context keys the plugin provides (K30), read on demand from the manager. */
const WINDOW_CONTEXT_KEYS = {
	/** A window of this desktop is focused. */
	focus: "windowFocus",
	/** The focused window's state (`normal`, `snapped`, …), empty when none. */
	state: "windowState",
	/** How many windows are open. */
	count: "windowCount",
	/** The running keyboard mode (`move`, `size`), empty when none. */
	mode: "windowMoveMode"
};
/** The snap commands and the zone each fills (zone ids of `DEFAULT_SNAP_ZONES`). */
const SNAP_ZONES = [
	[WINDOW_COMMANDS.snapLeft, "left"],
	[WINDOW_COMMANDS.snapRight, "right"],
	[WINDOW_COMMANDS.snapTop, "top"],
	[WINDOW_COMMANDS.snapBottom, "bottom"],
	[WINDOW_COMMANDS.snapTopLeft, "top-left"],
	[WINDOW_COMMANDS.snapTopRight, "top-right"],
	[WINDOW_COMMANDS.snapBottomLeft, "bottom-left"],
	[WINDOW_COMMANDS.snapBottomRight, "bottom-right"]
];
/** A window is focused; the condition of every per-window binding. */
const FOCUSED = WINDOW_CONTEXT_KEYS.focus;
/** A focused window that is not maximised or full screen (the move and size modes refuse those). */
const MOVABLE = `${FOCUSED} && ${WINDOW_CONTEXT_KEYS.state} != 'maximized' && ${WINDOW_CONTEXT_KEYS.state} != 'fullscreen'`;
/** The default keybindings (plugin layer, K37, K127); the user layer overrides any of them. */
const DEFAULT_WINDOW_KEYBINDINGS = [
	{
		key: "Ctrl+Alt+Left",
		command: WINDOW_COMMANDS.snapLeft,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+Right",
		command: WINDOW_COMMANDS.snapRight,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+Up",
		command: WINDOW_COMMANDS.maximize,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+Down",
		command: WINDOW_COMMANDS.restoreOrMinimize,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+Shift+Up",
		command: WINDOW_COMMANDS.snapTop,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+Shift+Down",
		command: WINDOW_COMMANDS.snapBottom,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+U",
		command: WINDOW_COMMANDS.snapTopLeft,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+I",
		command: WINDOW_COMMANDS.snapTopRight,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+J",
		command: WINDOW_COMMANDS.snapBottomLeft,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+K",
		command: WINDOW_COMMANDS.snapBottomRight,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Alt+F7",
		command: WINDOW_COMMANDS.move,
		when: MOVABLE,
		inputs: "allow"
	},
	{
		key: "Alt+F8",
		command: WINDOW_COMMANDS.resize,
		when: MOVABLE,
		inputs: "allow"
	},
	{
		key: "Ctrl+F6",
		command: WINDOW_COMMANDS.cycle,
		inputs: "allow",
		repeat: "allow"
	},
	{
		key: "Ctrl+Shift+F6",
		command: WINDOW_COMMANDS.cyclePrevious,
		inputs: "allow",
		repeat: "allow"
	},
	{
		key: "Ctrl+Alt+W",
		command: WINDOW_COMMANDS.close,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+M",
		command: WINDOW_COMMANDS.minimize,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Ctrl+Alt+D",
		command: WINDOW_COMMANDS.showDesktop,
		inputs: "allow"
	},
	{
		key: "Alt+Shift+Space",
		command: WINDOW_COMMANDS.systemMenu,
		when: FOCUSED,
		inputs: "allow"
	},
	{
		key: "Alt+Shift+T",
		command: WINDOW_COMMANDS.focusTaskbar,
		inputs: "allow"
	}
];
/** The title-bar controls that have a default binding, keyed like the chrome's `keyshortcuts` option (W97). */
const CONTROL_COMMANDS = {
	minimize: WINDOW_COMMANDS.minimize,
	maximize: WINDOW_COMMANDS.maximize,
	close: WINDOW_COMMANDS.close
};
/**
* `aria-keyshortcuts` for the title-bar controls (W97), from the default
* bindings on `platform`: pass it to a chrome (`createChrome(preset, {
* keyshortcuts })`) when the plugin is installed, so the buttons announce keys
* that really work. A host with its own bindings passes its own map.
*/
function windowKeyShortcuts(platform, keybindings = DEFAULT_WINDOW_KEYBINDINGS) {
	const keysOf = (command) => keybindings.filter((rule) => rule.command === command).map((rule) => rule[platform] ?? rule.key);
	return {
		minimize: ariaKeyShortcuts(keysOf(CONTROL_COMMANDS.minimize), platform),
		maximize: ariaKeyShortcuts(keysOf(CONTROL_COMMANDS.maximize), platform),
		close: ariaKeyShortcuts(keysOf(CONTROL_COMMANDS.close), platform)
	};
}
/** The keys whose release ends an Alt-Tab-style cycle (W73): any modifier the cycle bindings hold. */
const CYCLE_MODIFIER_KEYS = /* @__PURE__ */ new Set([
	"Control",
	"Alt",
	"Meta",
	"Shift"
]);
/**
* The windows plugin for one desktop's manager. Install it with
* `keyboard.plugin(windowsKeyboardPlugin(manager))`; the returned function of
* `plugin` removes commands, bindings and listeners again.
*/
function windowsKeyboardPlugin(manager, options = {}) {
	const messages = {
		...DEFAULT_WINDOWS_KEYBOARD_MESSAGES,
		...options.messages
	};
	const doc = () => options.document ?? (typeof document === "undefined" ? null : document);
	let fallback = null;
	const announce = (message) => {
		if (options.announce) return options.announce(message);
		const d = doc();
		if (!d) return;
		fallback ??= createPoliteAnnouncer(d);
		fallback(message);
	};
	const focused = () => {
		const id = manager.getSnapshot().focused;
		return id === null ? null : manager.get(id);
	};
	/** Runs `act` on the focused window and announces `say(title)` when it did something. */
	const onFocused = (act, say) => () => {
		const w = focused();
		if (!w || !act(w.id)) return false;
		announce(say(w.title));
		return true;
	};
	let cycle = null;
	const step = (direction) => () => {
		const snapshot = manager.getSnapshot();
		if (!cycle) {
			const list = snapshot.mru.filter((id) => {
				const w = manager.get(id);
				return w !== null && !w.hidden && w.blockedBy === null;
			});
			if (list.length < 2) return false;
			cycle = {
				list,
				index: 0
			};
		}
		cycle.index = (cycle.index + direction + cycle.list.length) % cycle.list.length;
		const id = cycle.list[cycle.index];
		if (id === void 0 || !manager.focus(id)) return false;
		const w = manager.get(id);
		if (w) announce(messages.cycled(w.title, cycle.index + 1, cycle.list.length));
		return true;
	};
	const startMode = (kind) => onFocused((id) => manager.startMode(id, kind), (title) => kind === "move" ? messages.moveMode(title) : messages.sizeMode(title));
	const commands = {
		[WINDOW_COMMANDS.move]: {
			title: messages.commandMove,
			category: messages.category,
			when: FOCUSED,
			run: startMode("move")
		},
		[WINDOW_COMMANDS.resize]: {
			title: messages.commandResize,
			category: messages.category,
			when: FOCUSED,
			run: startMode("size")
		},
		...Object.fromEntries(SNAP_ZONES.map(([command, zone]) => [command, {
			title: messages.commandSnap(zone),
			category: messages.category,
			when: FOCUSED,
			run: onFocused((id) => manager.snap(id, zone), (title) => messages.snapped(title, zone))
		}])),
		[WINDOW_COMMANDS.maximize]: {
			title: messages.commandMaximize,
			category: messages.category,
			when: FOCUSED,
			run: onFocused((id) => manager.maximize(id), messages.maximized)
		},
		[WINDOW_COMMANDS.minimize]: {
			title: messages.commandMinimize,
			category: messages.category,
			when: FOCUSED,
			run: onFocused((id) => manager.minimize(id), messages.minimized)
		},
		[WINDOW_COMMANDS.restore]: {
			title: messages.commandRestore,
			category: messages.category,
			when: FOCUSED,
			run: onFocused((id) => manager.restore(id), messages.restored)
		},
		[WINDOW_COMMANDS.restoreOrMinimize]: {
			title: messages.commandRestoreOrMinimize,
			category: messages.category,
			when: FOCUSED,
			run: () => {
				const w = focused();
				if (!w) return false;
				return w.state === "normal" ? onFocused((id) => manager.minimize(id), messages.minimized)() : onFocused((id) => manager.restore(id), messages.restored)();
			}
		},
		[WINDOW_COMMANDS.toggleMaximize]: {
			title: messages.commandToggleMaximize,
			category: messages.category,
			when: FOCUSED,
			run: () => {
				const w = focused();
				if (!w) return false;
				return onFocused((id) => manager.toggleMaximize(id), w.state === "maximized" ? messages.restored : messages.maximized)();
			}
		},
		[WINDOW_COMMANDS.close]: {
			title: messages.commandClose,
			category: messages.category,
			when: FOCUSED,
			run: async () => {
				const w = focused();
				if (!w) return false;
				const closed = await manager.close(w.id);
				if (closed) announce(messages.closed(w.title));
				return closed;
			}
		},
		[WINDOW_COMMANDS.cycle]: {
			title: messages.commandCycle,
			category: messages.category,
			run: step(1)
		},
		[WINDOW_COMMANDS.cyclePrevious]: {
			title: messages.commandCyclePrevious,
			category: messages.category,
			run: step(-1)
		},
		[WINDOW_COMMANDS.focusTaskbar]: {
			title: messages.commandFocusTaskbar,
			category: messages.category,
			run: () => {
				const bar = doc()?.querySelector(`[${KEYBOARD_REGION_ATTR}="${TASKBAR_REGION}"]`);
				if (!bar) return false;
				(bar.querySelector("[tabindex=\"0\"]") ?? bar).focus();
				return true;
			}
		},
		[WINDOW_COMMANDS.systemMenu]: {
			title: messages.commandSystemMenu,
			category: messages.category,
			when: FOCUSED,
			run: () => {
				const w = focused();
				const bar = (w ? Array.from(doc()?.querySelectorAll("[data-window-id]") ?? []).find((el) => el.getAttribute("data-window-id") === w.id) : void 0)?.querySelector("[data-window-titlebar]");
				if (!bar) return false;
				const r = bar.getBoundingClientRect();
				bar.dispatchEvent(new MouseEvent("contextmenu", {
					bubbles: true,
					cancelable: true,
					button: 2,
					clientX: r.left + 16,
					clientY: r.bottom
				}));
				return true;
			}
		},
		[WINDOW_COMMANDS.showDesktop]: {
			title: messages.commandShowDesktop,
			category: messages.category,
			run: () => (manager.showDesktop(), true)
		},
		[WINDOW_COMMANDS.cascade]: {
			title: messages.commandCascade,
			category: messages.category,
			run: () => (manager.cascade(), true)
		},
		[WINDOW_COMMANDS.tile]: {
			title: messages.commandTile,
			category: messages.category,
			run: () => (manager.tile("grid"), true)
		}
	};
	const context = {
		keys: Object.values(WINDOW_CONTEXT_KEYS),
		get(key) {
			const snapshot = manager.getSnapshot();
			const w = snapshot.focused === null ? null : manager.get(snapshot.focused);
			switch (key) {
				case WINDOW_CONTEXT_KEYS.focus: return w !== null;
				case WINDOW_CONTEXT_KEYS.state: return w?.state ?? "";
				case WINDOW_CONTEXT_KEYS.count: return snapshot.windows.length;
				case WINDOW_CONTEXT_KEYS.mode: return snapshot.mode?.kind ?? "";
				default: return;
			}
		}
	};
	return {
		name: WINDOW_PLUGIN,
		commands,
		keybindings: options.keybindings ?? DEFAULT_WINDOW_KEYBINDINGS,
		weight: options.weight,
		context: [context],
		setup() {
			const stopEvents = manager.onEvent((event) => {
				if (event.type === "focus" && cycle && event.id !== cycle.list[cycle.index]) cycle = null;
				if (event.type !== "mode" || event.phase === "start") return;
				const w = manager.get(event.id);
				if (!w) return;
				announce(event.phase === "cancel" ? messages.modeCancelled(w.title) : event.kind === "move" ? messages.moved(w.title) : messages.resized(w.title));
			});
			const d = doc();
			const onKeyUp = (e) => {
				if (CYCLE_MODIFIER_KEYS.has(e.key)) cycle = null;
			};
			d?.addEventListener("keyup", onKeyUp, true);
			return () => {
				stopEvents();
				d?.removeEventListener("keyup", onKeyUp, true);
				cycle = null;
			};
		}
	};
}
//#endregion
export { DEFAULT_WINDOW_KEYBINDINGS, WINDOW_COMMANDS, WINDOW_CONTEXT_KEYS, WINDOW_PLUGIN, windowKeyShortcuts, windowsKeyboardPlugin };
