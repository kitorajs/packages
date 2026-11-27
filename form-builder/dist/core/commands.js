//#region src/core/commands.ts
/**
* When a command's key may fire:
*   `builder` — focus is anywhere inside the builder;
*   `selection` — inside the builder, in edit mode, with an item selected;
*   `canvas` — focus is inside the canvas, in edit mode.
* Never while typing in a text field (the keyboard kit's `inputs: "ignore"`).
*/
const COMMAND_SCOPES = [
	"builder",
	"selection",
	"canvas"
];
/** The command ids, in the order a cheatsheet lists them. */
const BUILDER_COMMAND_IDS = [
	"formBuilder.undo",
	"formBuilder.redo",
	"formBuilder.duplicate",
	"formBuilder.remove",
	"formBuilder.clearSelection",
	"formBuilder.selectNext",
	"formBuilder.selectPrevious"
];
/** The default manifest. A host rebinds through its own `KeyboardProvider`, not by editing this. */
const BUILDER_COMMANDS = {
	"formBuilder.undo": {
		title: "Undo",
		keys: ["Mod+Z"],
		scope: "builder"
	},
	"formBuilder.redo": {
		title: "Redo",
		keys: ["Mod+Shift+Z", "Mod+Y"],
		scope: "builder"
	},
	"formBuilder.duplicate": {
		title: "Duplicate the selection",
		keys: ["Mod+D"],
		scope: "selection"
	},
	"formBuilder.remove": {
		title: "Delete the selection",
		keys: ["Delete", "Backspace"],
		scope: "selection"
	},
	"formBuilder.clearSelection": {
		title: "Clear the selection",
		keys: ["Escape"],
		scope: "selection"
	},
	"formBuilder.selectNext": {
		title: "Select the next item",
		keys: ["ArrowDown"],
		scope: "canvas"
	},
	"formBuilder.selectPrevious": {
		title: "Select the previous item",
		keys: ["ArrowUp"],
		scope: "canvas"
	}
};
/** The category the commands show under in a host's shortcuts editor. */
const BUILDER_COMMAND_CATEGORY = "Form builder";
/** The attribute value the canvas element carries (`data-fb="canvas"`); the `canvas` scope looks for it. */
const CANVAS_SELECTOR = "[data-fb=canvas]";
/** The action a command runs on `state`, or null when it does nothing there (no selection, preview mode). */
function commandAction(id, state) {
	const sel = state.mode === "edit" ? state.selectedId : null;
	switch (id) {
		case "formBuilder.undo": return { type: "undo" };
		case "formBuilder.redo": return { type: "redo" };
		case "formBuilder.duplicate": return sel === null ? null : {
			type: "duplicate",
			id: sel
		};
		case "formBuilder.remove": return sel === null ? null : {
			type: "remove",
			id: sel
		};
		case "formBuilder.clearSelection": return sel === null ? null : {
			type: "select",
			id: null
		};
		case "formBuilder.selectNext": return state.mode === "edit" ? {
			type: "selectSibling",
			delta: 1
		} : null;
		case "formBuilder.selectPrevious": return state.mode === "edit" ? {
			type: "selectSibling",
			delta: -1
		} : null;
	}
}
//#endregion
export { BUILDER_COMMANDS, BUILDER_COMMAND_CATEGORY, BUILDER_COMMAND_IDS, CANVAS_SELECTOR, COMMAND_SCOPES, commandAction };
