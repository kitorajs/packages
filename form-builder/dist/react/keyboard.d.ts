import { CommandScope } from "../core/commands.js";
import "../core/index.js";
import { Keyboard } from "@kitora/keyboard";
//#region src/react/keyboard.d.ts
/** The context key each scope's rules require. */
export declare const SCOPE_CONTEXT_KEYS: { readonly [S in CommandScope]: string; };
/**
 * Registers the builder's commands on the keyboard engine (the host's, or a
 * local one) while mounted and routes each to the builder in context when focus
 * is inside `root`. Returns the engine.
 */
export declare function useBuilderShortcuts(root: () => HTMLElement | null): Keyboard;
//#endregion