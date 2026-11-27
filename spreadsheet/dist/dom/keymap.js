import { isComposingStroke, isShortcutCandidate, matchChord, parseBinding } from "@kitora/keyboard";
//#region src/dom/keymap.ts
/** Scroll to the selection's moving corner when Shift extended it, else to the active cell. */
function revealSelection(store, ctx, stroke) {
	const s = store.getState().selection;
	ctx.reveal(stroke.shiftKey ? s.focus : s.active);
}
/** The default table: the Excel / Sheets keys. Order matters only between overlapping chords (the first match wins). */
const GRID_KEY_BINDINGS = [
	...[
		[
			"ArrowDown",
			1,
			0
		],
		[
			"ArrowUp",
			-1,
			0
		],
		[
			"ArrowRight",
			0,
			1
		],
		[
			"ArrowLeft",
			0,
			-1
		]
	].flatMap(([key, dr, dc]) => [{
		keys: `[Shift]+${key}`,
		title: "Move one cell (Shift extends)",
		run: (s, c, k) => (s.move(dr, dc, { extend: k.shiftKey }), revealSelection(s, c, k))
	}, {
		keys: `Mod+[Shift]+${key}`,
		title: "Jump to the data edge (Shift extends)",
		run: (s, c, k) => (s.move(dr, dc, {
			extend: k.shiftKey,
			jump: true
		}), revealSelection(s, c, k))
	}]),
	{
		keys: "[Shift]+Tab",
		title: "Move right (Shift: left)",
		run: (s, c, k) => (s.move(0, k.shiftKey ? -1 : 1), c.reveal(s.getState().selection.active))
	},
	{
		keys: "Shift+Enter",
		title: "Move up",
		run: (s, c) => (s.move(-1, 0), c.reveal(s.getState().selection.active))
	},
	{
		keys: "Enter",
		title: "Edit the cell",
		run: (s) => s.startEdit("edit")
	},
	{
		keys: "F2",
		title: "Edit the cell",
		run: (s) => s.startEdit("edit")
	},
	{
		keys: "Delete",
		title: "Clear the selected cells",
		run: (s) => s.clearContents()
	},
	{
		keys: "Backspace",
		title: "Clear the selected cells",
		run: (s) => s.clearContents()
	},
	{
		keys: "Escape",
		title: "Clear the copy outline",
		run: (s) => (s.clearClipMark(), false)
	},
	{
		keys: "[Shift]+PageDown",
		title: "Move a screen down",
		run: (s, c, k) => (s.move(c.pageRows, 0, { extend: k.shiftKey }), revealSelection(s, c, k))
	},
	{
		keys: "[Shift]+PageUp",
		title: "Move a screen up",
		run: (s, c, k) => (s.move(-c.pageRows, 0, { extend: k.shiftKey }), revealSelection(s, c, k))
	},
	{
		keys: "[Shift]+Home",
		title: "Start of the row",
		run: (s, c, k) => {
			const sel = s.getState().selection;
			s.select({
				row: (k.shiftKey ? sel.focus : sel.active).row,
				col: 0
			}, { extend: k.shiftKey });
			revealSelection(s, c, k);
		}
	},
	{
		keys: "Mod+[Shift]+Home",
		title: "Cell A1",
		run: (s, c, k) => (s.select({
			row: 0,
			col: 0
		}, { extend: k.shiftKey }), revealSelection(s, c, k))
	},
	{
		keys: "[Shift]+End",
		title: "Last data column",
		run: (s, c, k) => {
			const sel = s.getState().selection;
			s.select({
				row: (k.shiftKey ? sel.focus : sel.active).row,
				col: Math.max(0, s.engine.extent().cols - 1)
			}, { extend: k.shiftKey });
			revealSelection(s, c, k);
		}
	},
	{
		keys: "Mod+[Shift]+End",
		title: "Last data cell",
		run: (s, c, k) => {
			const extent = s.engine.extent();
			s.select({
				row: Math.max(0, extent.rows - 1),
				col: Math.max(0, extent.cols - 1)
			}, { extend: k.shiftKey });
			revealSelection(s, c, k);
		}
	},
	{
		keys: "Shift+Space",
		title: "Select the row",
		run: (s) => s.selectRows(s.getState().selection.active.row, s.getState().selection.active.row)
	},
	{
		keys: "Mod+Space",
		title: "Select the column",
		run: (s) => s.selectCols(s.getState().selection.active.col, s.getState().selection.active.col)
	},
	{
		keys: "Mod+Z",
		title: "Undo",
		run: (s) => s.undo()
	},
	{
		keys: "Mod+Shift+Z",
		title: "Redo",
		run: (s) => s.redo()
	},
	{
		keys: "Mod+Y",
		title: "Redo",
		run: (s) => s.redo()
	},
	{
		keys: "Mod+A",
		title: "Select everything",
		run: (s) => s.selectAll()
	},
	{
		keys: "Mod+B",
		title: "Bold",
		run: (s) => s.toggleFlag("bold")
	},
	{
		keys: "Mod+I",
		title: "Italic",
		run: (s) => s.toggleFlag("italic")
	}
];
/** The default fallback: a printable character typed without Ctrl/Cmd/Alt (AltGr characters count) replaces the cell. */
const typeToEdit = (stroke, store) => {
	if (stroke.type !== "keydown" || isComposingStroke(stroke) || [...stroke.key].length !== 1) return false;
	if (!(stroke.altGraph === true) && (stroke.ctrlKey || stroke.metaKey || stroke.altKey)) return false;
	store.startEdit("enter", stroke.key);
	return true;
};
/**
* Compile a binding table into a keymap. Bindings are parsed once, here (a malformed one throws the
* keyboard kit's `BindingParseError` at once, not on the first key press); each must be one chord.
*/
function gridKeymap(bindings, fallback = typeToEdit) {
	const compiled = bindings.map((binding) => {
		const [chord, ...rest] = parseBinding(binding.keys);
		if (!chord || rest.length > 0) throw new Error(`gridKeymap: "${binding.keys}" must be a single chord (the grid has no key sequences)`);
		return {
			chord,
			binding
		};
	});
	return (stroke, store, ctx) => {
		if (stroke.type !== "keydown") return false;
		if (isShortcutCandidate(stroke)) {
			const hit = compiled.find((c) => matchChord(c.chord, stroke, ctx.platform));
			if (hit) return hit.binding.run(store, ctx, stroke) !== false;
		}
		return fallback(stroke, store, ctx);
	};
}
/** Excel / Sheets keys: `GRID_KEY_BINDINGS` plus typing to replace. */
const defaultGridKeymap = gridKeymap(GRID_KEY_BINDINGS);
//#endregion
export { GRID_KEY_BINDINGS, defaultGridKeymap, gridKeymap, typeToEdit };
