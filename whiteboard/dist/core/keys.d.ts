//#region src/core/keys.d.ts
/** Every command the board answers, beyond pointer gestures. */
export declare const BOARD_COMMANDS: readonly ["undo", "redo", "delete", "duplicate", "selectAll", "group", "ungroup", "toFront", "forward", "backward", "toBack", "copy", "cut", "paste", "zoomIn", "zoomOut", "zoomReset", "zoomFit", "escape", "tool:select", "tool:hand", "tool:rect", "tool:ellipse", "tool:diamond", "tool:line", "tool:arrow", "tool:text", "tool:sticky", "tool:draw"];
/** A named board action (`BOARD_COMMANDS`) a key or button can run, such as `undo` or `tool:rect`. */
export type BoardCommand = (typeof BOARD_COMMANDS)[number];
/** Bindings per command, in the keyboard kit's grammar. `Mod` is ⌘ on macOS and Ctrl elsewhere. */
export type Keymap = Readonly<Partial<Record<BoardCommand, readonly string[]>>>;
/** The board's built-in key bindings. */
export declare const DEFAULT_KEYMAP: Keymap;
//#endregion