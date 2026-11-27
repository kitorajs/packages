import { DockLayout } from "./types.js";
//#region src/core/invariants.d.ts
/** Every rule the layout breaks, as `path: problem` lines; empty when the layout is valid. */
export declare function checkInvariants(layout: DockLayout): string[];
//#endregion