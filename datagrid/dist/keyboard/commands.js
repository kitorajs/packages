//#region src/keyboard/commands.ts
/** Command ids, namespaced `datagrid.` (K125). */
const DATAGRID_COMMANDS = {
	focusSearch: "datagrid.focusSearch",
	openFilters: "datagrid.openFilters",
	openViews: "datagrid.openViews",
	openColumns: "datagrid.openColumns",
	openSort: "datagrid.openSort",
	showShortcuts: "datagrid.showShortcuts",
	selectAll: "datagrid.selectAll",
	clearSelection: "datagrid.clearSelection",
	cellUp: "datagrid.cellUp",
	cellDown: "datagrid.cellDown",
	cellLeft: "datagrid.cellLeft",
	cellRight: "datagrid.cellRight",
	cellRowStart: "datagrid.cellRowStart",
	cellRowEnd: "datagrid.cellRowEnd",
	cellGridStart: "datagrid.cellGridStart",
	cellGridEnd: "datagrid.cellGridEnd",
	cellPageUp: "datagrid.cellPageUp",
	cellPageDown: "datagrid.cellPageDown",
	extendRangeUp: "datagrid.extendRangeUp",
	extendRangeDown: "datagrid.extendRangeDown",
	extendRangeLeft: "datagrid.extendRangeLeft",
	extendRangeRight: "datagrid.extendRangeRight",
	extendRangeRowStart: "datagrid.extendRangeRowStart",
	extendRangeRowEnd: "datagrid.extendRangeRowEnd",
	extendRangeGridStart: "datagrid.extendRangeGridStart",
	extendRangeGridEnd: "datagrid.extendRangeGridEnd",
	extendRangePageUp: "datagrid.extendRangePageUp",
	extendRangePageDown: "datagrid.extendRangePageDown",
	selectRowCells: "datagrid.selectRowCells",
	selectAllCells: "datagrid.selectAllCells",
	clearCellRange: "datagrid.clearCellRange",
	editCell: "datagrid.editCell",
	undo: "datagrid.undo",
	redo: "datagrid.redo"
};
/** The category every grid command is listed under in a cheatsheet or editor. */
const DATAGRID_CATEGORY = "Data grid";
/**
* The toolbar keys (`useShortcuts`). Plain single keys, so the kit's `smart`
* input policy keeps them out of text fields exactly as the old tag check
* did, and `[Shift]+?` fires on every layout that types `?`.
*/
const DATAGRID_TOOLBAR_KEYS = [
	{
		key: "/",
		command: DATAGRID_COMMANDS.focusSearch
	},
	{
		key: "f",
		command: DATAGRID_COMMANDS.openFilters
	},
	{
		key: "v",
		command: DATAGRID_COMMANDS.openViews
	},
	{
		key: "c",
		command: DATAGRID_COMMANDS.openColumns
	},
	{
		key: "s",
		command: DATAGRID_COMMANDS.openSort
	},
	{
		key: "[Shift]+?",
		command: DATAGRID_COMMANDS.showShortcuts
	}
];
/** The scope name prefix the selection keys are bound to (`scope.datagrid-<n>`, K27). */
const DATAGRID_SCOPE_PREFIX = "datagrid-";
const move = (key, corner = false, extend = false) => ({
	type: "move",
	key,
	corner,
	extend
});
/** A binding with Shift (`withShift('ArrowUp')` is `Shift+ArrowUp`): the extend keys are the move keys plus Shift. */
const withShift = (binding) => `Shift+${binding}`;
/**
* The cell-range keys (WAI-ARIA grid pattern, as MUI X and the form kit's `EditableGrid` do): arrows move the
* focused cell, Home / End to the row's first and last data cell, Mod+Home / Mod+End to the page's corners,
* PageUp / PageDown by the visible page; Shift with any of them extends the range from its anchor; Shift+Space
* takes the focused cell's row, Mod+A every data cell on the page, Escape clears the range (the row selection
* on a second press), Enter and F2 edit an editable cell. A `KeyboardProvider` lists and remaps them.
*/
const DATAGRID_CELL_KEYS = [
	{
		key: "ArrowUp",
		command: DATAGRID_COMMANDS.cellUp,
		title: "Move to the cell above",
		action: move("ArrowUp")
	},
	{
		key: "ArrowDown",
		command: DATAGRID_COMMANDS.cellDown,
		title: "Move to the cell below",
		action: move("ArrowDown")
	},
	{
		key: "ArrowLeft",
		command: DATAGRID_COMMANDS.cellLeft,
		title: "Move to the cell on the left",
		action: move("ArrowLeft")
	},
	{
		key: "ArrowRight",
		command: DATAGRID_COMMANDS.cellRight,
		title: "Move to the cell on the right",
		action: move("ArrowRight")
	},
	{
		key: "Home",
		command: DATAGRID_COMMANDS.cellRowStart,
		title: "Move to the row's first cell",
		action: move("Home")
	},
	{
		key: "End",
		command: DATAGRID_COMMANDS.cellRowEnd,
		title: "Move to the row's last cell",
		action: move("End")
	},
	{
		key: "Mod+Home",
		command: DATAGRID_COMMANDS.cellGridStart,
		title: "Move to the first cell",
		action: move("Home", true)
	},
	{
		key: "Mod+End",
		command: DATAGRID_COMMANDS.cellGridEnd,
		title: "Move to the last cell",
		action: move("End", true)
	},
	{
		key: "PageUp",
		command: DATAGRID_COMMANDS.cellPageUp,
		title: "Move up one page",
		action: move("PageUp")
	},
	{
		key: "PageDown",
		command: DATAGRID_COMMANDS.cellPageDown,
		title: "Move down one page",
		action: move("PageDown")
	},
	{
		key: withShift("ArrowUp"),
		command: DATAGRID_COMMANDS.extendRangeUp,
		title: "Extend the range up",
		action: move("ArrowUp", false, true)
	},
	{
		key: withShift("ArrowDown"),
		command: DATAGRID_COMMANDS.extendRangeDown,
		title: "Extend the range down",
		action: move("ArrowDown", false, true)
	},
	{
		key: withShift("ArrowLeft"),
		command: DATAGRID_COMMANDS.extendRangeLeft,
		title: "Extend the range left",
		action: move("ArrowLeft", false, true)
	},
	{
		key: withShift("ArrowRight"),
		command: DATAGRID_COMMANDS.extendRangeRight,
		title: "Extend the range right",
		action: move("ArrowRight", false, true)
	},
	{
		key: withShift("Home"),
		command: DATAGRID_COMMANDS.extendRangeRowStart,
		title: "Extend the range to the row's first cell",
		action: move("Home", false, true)
	},
	{
		key: withShift("End"),
		command: DATAGRID_COMMANDS.extendRangeRowEnd,
		title: "Extend the range to the row's last cell",
		action: move("End", false, true)
	},
	{
		key: `Mod+${withShift("Home")}`,
		command: DATAGRID_COMMANDS.extendRangeGridStart,
		title: "Extend the range to the first cell",
		action: move("Home", true, true)
	},
	{
		key: `Mod+${withShift("End")}`,
		command: DATAGRID_COMMANDS.extendRangeGridEnd,
		title: "Extend the range to the last cell",
		action: move("End", true, true)
	},
	{
		key: withShift("PageUp"),
		command: DATAGRID_COMMANDS.extendRangePageUp,
		title: "Extend the range up one page",
		action: move("PageUp", false, true)
	},
	{
		key: withShift("PageDown"),
		command: DATAGRID_COMMANDS.extendRangePageDown,
		title: "Extend the range down one page",
		action: move("PageDown", false, true)
	},
	{
		key: withShift("Space"),
		command: DATAGRID_COMMANDS.selectRowCells,
		title: "Select the row's cells",
		action: { type: "selectRow" }
	},
	{
		key: "Mod+A",
		command: DATAGRID_COMMANDS.selectAllCells,
		title: "Select every cell on the page",
		action: { type: "selectAll" }
	},
	{
		key: "Escape",
		command: DATAGRID_COMMANDS.clearCellRange,
		title: "Clear the cell range",
		action: { type: "clear" }
	},
	{
		key: "Enter",
		command: DATAGRID_COMMANDS.editCell,
		title: "Edit the cell",
		action: { type: "edit" }
	},
	{
		key: "F2",
		command: DATAGRID_COMMANDS.editCell,
		title: "Edit the cell",
		action: { type: "edit" }
	}
];
/** The scope token a grid puts on each focusable data cell; the cell keys fire only while one has focus. */
const cellScopeOf = (gridScope) => `${gridScope}-cell`;
/**
* The context key a grid sets while it has a cell range, so Escape clears the range before the row selection.
* A context key rather than a scope attribute: scopes are read when focus moves, and Mod+A or a drag makes a
* range without moving focus.
*/
const rangeKeyOf = (gridScope) => `${gridScope}.hasRange`;
/** The edit-history keys: Mod+Z undoes, Mod+Shift+Z and Ctrl+Y redo (as in spreadsheets and editors). */
const DATAGRID_HISTORY_KEYS = [
	{
		key: "Mod+Z",
		command: DATAGRID_COMMANDS.undo
	},
	{
		key: `Mod+${withShift("Z")}`,
		command: DATAGRID_COMMANDS.redo
	},
	{
		key: "Ctrl+Y",
		command: DATAGRID_COMMANDS.redo
	}
];
//#endregion
export { DATAGRID_CATEGORY, DATAGRID_CELL_KEYS, DATAGRID_COMMANDS, DATAGRID_HISTORY_KEYS, DATAGRID_SCOPE_PREFIX, DATAGRID_TOOLBAR_KEYS, cellScopeOf, rangeKeyOf };
