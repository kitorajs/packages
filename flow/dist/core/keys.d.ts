//#region src/core/keys.d.ts
/** Every command the canvas key map can run. */
export declare const FLOW_COMMANDS: readonly ["undo", "redo", "copy", "cut", "paste", "duplicate", "delete", "selectAll", "clearSelection", "zoomIn", "zoomOut", "fitView", "resetZoom", "focusLeft", "focusRight", "focusUp", "focusDown", "nudgeLeft", "nudgeRight", "nudgeUp", "nudgeDown", "toggleSelect"];
/** One of `FLOW_COMMANDS`. */
export type FlowCommand = (typeof FLOW_COMMANDS)[number];
/**
 * One key binding of the canvas, as data: a binding string in the keyboard
 * kit's grammar (`Mod+z`, `Alt+ArrowLeft`, `Plus`; `Mod` is ⌘ on Apple
 * platforms and Ctrl elsewhere) and the command it runs. `shift` marks the
 * Shift variant of a command whose behaviour Shift changes (nudge ×5, add to
 * the selection). The React canvas registers these as keyboard-kit commands
 * scoped to the focused canvas, so a host's keymap editor, cheatsheet and
 * conflict checks see them.
 */
export interface FlowKeyBinding {
  readonly key: string;
  readonly command: FlowCommand;
  readonly shift?: boolean;
}
/** The key-map seam's default: arrows move focus, Alt+arrows move the selection, the usual editing chords. Pass your own list to rebind. */
export declare const FLOW_KEY_BINDINGS: readonly FlowKeyBinding[];
/** The bindings with some commands rebound: every default binding of a listed command is replaced by the given keys. */
export declare function rebindFlowKeys(overrides: Readonly<Partial<Record<FlowCommand, readonly string[]>>>, base?: readonly FlowKeyBinding[]): FlowKeyBinding[];
/** The default bindings for a help panel, in display order. */
export declare const FLOW_KEY_HELP: readonly {
  readonly keys: string;
  readonly what: string;
}[];
//#endregion