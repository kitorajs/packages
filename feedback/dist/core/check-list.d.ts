//#region src/core/check-list.d.ts
/** Every result a check can show, in the order a check moves through them. */
export declare const CHECK_STATUSES: readonly ["running", "passed", "failed", "skipped"];
/** One check's result: `passed`, `failed`, `skipped` (not checked, or not checked yet) or `running`. */
export type CheckStatus = (typeof CHECK_STATUSES)[number];
/** The spoken (visually hidden) name of each result; the icon and its colour are never the only signal. */
export declare const CHECK_STATUS_LABELS: Readonly<Record<CheckStatus, string>>;
//#endregion