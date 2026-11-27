import { BuilderAction, BuilderState } from "./state.js";
//#region src/core/commands.d.ts
/**
 * When a command's key may fire:
 *   `builder` — focus is anywhere inside the builder;
 *   `selection` — inside the builder, in edit mode, with an item selected;
 *   `canvas` — focus is inside the canvas, in edit mode.
 * Never while typing in a text field (the keyboard kit's `inputs: "ignore"`).
 */
export declare const COMMAND_SCOPES: readonly ["builder", "selection", "canvas"];
/** Where a command's key may fire, one of `COMMAND_SCOPES`. */
export type CommandScope = (typeof COMMAND_SCOPES)[number];
/** One builder command as data: its title, default keys and scope. */
export interface BuilderCommandInfo {
  /** The name the cheatsheet and command palette show. */
  readonly title: string;
  /** Default keys in the keyboard kit's syntax (`Mod+Z`). */
  readonly keys: readonly string[];
  /** When the key may fire. */
  readonly scope: CommandScope;
}
/** The command ids, in the order a cheatsheet lists them. */
export declare const BUILDER_COMMAND_IDS: readonly ["formBuilder.undo", "formBuilder.redo", "formBuilder.duplicate", "formBuilder.remove", "formBuilder.clearSelection", "formBuilder.selectNext", "formBuilder.selectPrevious"];
/** A builder command id, one of `BUILDER_COMMAND_IDS`. */
export type BuilderCommandId = (typeof BUILDER_COMMAND_IDS)[number];
/** The default manifest. A host rebinds through its own `KeyboardProvider`, not by editing this. */
export declare const BUILDER_COMMANDS: { readonly [K in BuilderCommandId]: BuilderCommandInfo; };
/** The category the commands show under in a host's shortcuts editor. */
export declare const BUILDER_COMMAND_CATEGORY = "Form builder";
/** The attribute value the canvas element carries (`data-fb="canvas"`); the `canvas` scope looks for it. */
export declare const CANVAS_SELECTOR = "[data-fb=canvas]";
/** The action a command runs on `state`, or null when it does nothing there (no selection, preview mode). */
export declare function commandAction(id: BuilderCommandId, state: Pick<BuilderState, "mode" | "selectedId">): BuilderAction | null;
//#endregion