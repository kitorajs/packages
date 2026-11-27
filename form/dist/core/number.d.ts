//#region src/core/number.d.ts
/** How an empty number input is stored. Canonical list for UIs and docs. */
export declare const NUMBER_EMPTY: readonly ["undefined", "null"];
/** How an empty number input is stored: `undefined` or `null` (see {@link NUMBER_EMPTY}). */
export type NumberEmpty = (typeof NUMBER_EMPTY)[number];
/**
 * Parse the raw text of a number input. Blank, partial (`"-"`, `"1e"`) or
 * non-finite input yields the empty value of `policy` (`undefined` by default,
 * or `null`); anything else is a finite number.
 */
export declare function parseNumberInput(raw: string, policy?: NumberEmpty): number | null | undefined;
//#endregion