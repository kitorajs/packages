import { NavKey } from "@kitora/keyboard/roving";
//#region src/react/keys.d.ts
/** The index a key moves to in a 1D run of `count` items (either arrow axis walks it); `current` -1 = nothing active. `null` for keys it ignores or no move. */
export declare function listStep(event: NavKey, current: number, count: number): number | null;
/** The index a key moves to in a grid of `count` cells, `columns` per row (reading order). `null` for keys it ignores or no move. */
export declare function gridStep(event: NavKey, current: number, count: number, columns: number): number | null;
//#endregion