import { BoardStorage } from "../core/serialize.js";
//#region src/dom/storage.d.ts
/** localStorage under `prefix + key`. Quota and privacy-mode errors reject the save, never throw sync. */
export declare function localBoardStorage(prefix?: string): BoardStorage;
/** In-memory board storage for tests and demos, optionally pre-filled with `seed` (key to JSON). */
export declare function memoryBoardStorage(seed?: Readonly<Record<string, string>>): BoardStorage;
//#endregion