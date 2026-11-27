//#region src/core/progress.d.ts
/** Percent of `value` between `min` and `max`, clamped to 0–100; NaN reads 0. */
export declare function progressPercent(value: number, min?: number, max?: number): number;
/** "1.2 MB of 4 MB · 32 s left" style remaining-time text, from bytes per second. */
export declare function etaLabel(done: number, total: number, bytesPerSecond: number): string;
//#endregion