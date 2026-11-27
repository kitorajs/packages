import { CommandSpec, RunContext } from "../core/commands.js";
import { KeybindingRule } from "../core/keymap.js";
import { KeybindingOptions } from "./hooks.js";
import { ReactNode } from "react";
//#region src/react/components.d.ts
export interface CommandProps<A = undefined> {
  /** The command id, namespaced (`editor.save`). */
  readonly id: string;
  /** The command: its title, category, enablement and `run`. */
  readonly spec: CommandSpec<A>;
  /**
   * Default-layer keys for this command, bound while mounted (`["Mod+S"]`).
   * @default []
   */
  readonly keys?: readonly string[];
  /** The `when` for those keys. */
  readonly when?: KeybindingRule["when"];
  /** Rendered unchanged; the command comes and goes with them. */
  readonly children?: ReactNode;
}
/** Registers `spec` as `id` (and binds `keys`) while mounted. */
export declare function Command<A = undefined>({ id, spec, keys, when, children }: CommandProps<A>): import("react/jsx-runtime").JSX.Element;
export interface ShortcutProps extends KeybindingOptions {
  /** The binding (`Mod+S`, `g i`). */
  readonly keys: string;
  /** Called when the binding fires, with the run context. */
  readonly onKey: (ctx: RunContext) => void;
  /** Rendered unchanged; the binding comes and goes with them. */
  readonly children?: ReactNode;
}
/** Binds `keys` to `onKey` while mounted; the handler is always the latest (K146). */
export declare function Shortcut({ keys, onKey, children, ...options }: ShortcutProps): import("react/jsx-runtime").JSX.Element;
//#endregion