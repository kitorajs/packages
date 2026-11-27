//#region src/core/keys.ts
/** Every command the canvas key map can run. */
const FLOW_COMMANDS = [
	"undo",
	"redo",
	"copy",
	"cut",
	"paste",
	"duplicate",
	"delete",
	"selectAll",
	"clearSelection",
	"zoomIn",
	"zoomOut",
	"fitView",
	"resetZoom",
	"focusLeft",
	"focusRight",
	"focusUp",
	"focusDown",
	"nudgeLeft",
	"nudgeRight",
	"nudgeUp",
	"nudgeDown",
	"toggleSelect"
];
const ARROW_KEYS = {
	left: "ArrowLeft",
	right: "ArrowRight",
	up: "ArrowUp",
	down: "ArrowDown"
};
const FOCUS = {
	left: "focusLeft",
	right: "focusRight",
	up: "focusUp",
	down: "focusDown"
};
const NUDGE = {
	left: "nudgeLeft",
	right: "nudgeRight",
	up: "nudgeUp",
	down: "nudgeDown"
};
/** The key-map seam's default: arrows move focus, Alt+arrows move the selection, the usual editing chords. Pass your own list to rebind. */
const FLOW_KEY_BINDINGS = [
	{
		key: "Mod+z",
		command: "undo"
	},
	{
		key: "Mod+Shift+z",
		command: "redo"
	},
	{
		key: "Mod+y",
		command: "redo"
	},
	{
		key: "Mod+c",
		command: "copy"
	},
	{
		key: "Mod+x",
		command: "cut"
	},
	{
		key: "Mod+v",
		command: "paste"
	},
	{
		key: "Mod+d",
		command: "duplicate"
	},
	{
		key: "Mod+a",
		command: "selectAll"
	},
	{
		key: "Mod+0",
		command: "resetZoom"
	},
	...[
		"left",
		"right",
		"up",
		"down"
	].flatMap((d) => [
		{
			key: ARROW_KEYS[d],
			command: FOCUS[d]
		},
		{
			key: `Alt+${ARROW_KEYS[d]}`,
			command: NUDGE[d]
		},
		{
			key: `Alt+Shift+${ARROW_KEYS[d]}`,
			command: NUDGE[d],
			shift: true
		}
	]),
	{
		key: "Delete",
		command: "delete"
	},
	{
		key: "Backspace",
		command: "delete"
	},
	{
		key: "Escape",
		command: "clearSelection"
	},
	{
		key: "Plus",
		command: "zoomIn"
	},
	{
		key: "Equal",
		command: "zoomIn"
	},
	{
		key: "Minus",
		command: "zoomOut"
	},
	{
		key: "f",
		command: "fitView"
	},
	{
		key: "Space",
		command: "toggleSelect"
	},
	{
		key: "Enter",
		command: "toggleSelect"
	},
	{
		key: "Shift+Space",
		command: "toggleSelect",
		shift: true
	},
	{
		key: "Shift+Enter",
		command: "toggleSelect",
		shift: true
	}
];
/** The bindings with some commands rebound: every default binding of a listed command is replaced by the given keys. */
function rebindFlowKeys(overrides, base = FLOW_KEY_BINDINGS) {
	const replaced = new Set(Object.keys(overrides));
	const kept = base.filter((b) => !replaced.has(b.command));
	const added = FLOW_COMMANDS.flatMap((command) => (overrides[command] ?? []).map((key) => ({
		key,
		command
	})));
	return [...kept, ...added];
}
/** The default bindings for a help panel, in display order. */
const FLOW_KEY_HELP = [
	{
		keys: "← → ↑ ↓",
		what: "Focus the nearest node that way"
	},
	{
		keys: "Space / Enter",
		what: "Select the focused node (Shift adds)"
	},
	{
		keys: "Alt + arrows",
		what: "Move the selection (Shift: ×5)"
	},
	{
		keys: "Delete",
		what: "Delete the selection"
	},
	{
		keys: "⌘/Ctrl Z · ⇧⌘Z",
		what: "Undo · redo"
	},
	{
		keys: "⌘/Ctrl C · X · V · D",
		what: "Copy · cut · paste · duplicate"
	},
	{
		keys: "⌘/Ctrl A",
		what: "Select all"
	},
	{
		keys: "+ − · F · ⌘0",
		what: "Zoom in, out · fit view · 100%"
	},
	{
		keys: "Esc",
		what: "Clear the selection"
	}
];
//#endregion
export { FLOW_COMMANDS, FLOW_KEY_BINDINGS, FLOW_KEY_HELP, rebindFlowKeys };
