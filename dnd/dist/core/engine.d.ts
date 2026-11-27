import { DropOperation } from "./vocabulary.js";
import { DndEngine, EngineOptions, KeyModifiers } from "./types.js";
//#region src/core/engine.d.ts
/**
 * The OS convention (D60): Ctrl+Shift (Windows / Linux) or Cmd+Alt (macOS)
 * links, Alt or Ctrl copies, nothing moves. Pass `operationFor` to change it.
 */
export declare function operationForKeys(keys: KeyModifiers): DropOperation;
/** The engine; see `DndEngine` and the invariants at the top of this file. */
export declare function createDndEngine<TData>(options?: EngineOptions<TData>): DndEngine<TData>;
//#endregion