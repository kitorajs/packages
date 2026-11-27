//#region src/core/lines.d.ts
/** Parses a line spec (`"1,3-5"`, `"{2-4}"`, or an array of numbers) into a set of 1-based line numbers. Invalid parts are skipped. */
export declare function parseLineRanges(spec: string | readonly number[] | undefined): ReadonlySet<number>;
//#endregion