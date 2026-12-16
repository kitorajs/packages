//#region src/core/check-list.d.ts
/**
 * Every built-in result a check can show: the four a check moves through (`running`, then `passed`, `failed` or
 * `skipped`), then the two that are neither a pass nor a failure (`delegated`, `limited`).
 */
export declare const CHECK_STATUSES: readonly ["running", "passed", "failed", "skipped", "delegated", "limited"];
/**
 * One check's built-in result:
 * - `running`: being checked now.
 * - `passed` / `failed`: checked here, with that result.
 * - `skipped`: not checked (an earlier check failed, or it has not run yet).
 * - `delegated`: not checked by this list because another check answers it (the description says which); it ran nowhere
 *   here and nothing failed.
 * - `limited`: checked, and something optional is missing (a permission only a side feature needs); the main job still
 *   works, so it is no failure and no full pass.
 */
export type CheckStatus = (typeof CHECK_STATUSES)[number];
/**
 * A line's status: a built-in {@link CheckStatus}, or a status the app defines (its icon, tone and spoken name are given
 * to the list as a `CheckStatusDefinition`). The built-in names keep their autocompletion.
 */
export type CheckListStatus = CheckStatus | (string & {});
/** The spoken (visually hidden) name of each result; the icon and its colour are never the only signal. */
export declare const CHECK_STATUS_LABELS: Readonly<Record<CheckStatus, string>>;
/**
 * How a result counts in a summary of the list: `pass`, `fail`, `pending` (still running) or `neutral` (counted as
 * neither passed nor failed: `skipped`, `delegated`, `limited`, and any app status that does not say otherwise).
 */
export type CheckOutcome = "pass" | "fail" | "pending" | "neutral";
/** How each built-in result counts (see {@link CheckOutcome}). */
export declare const CHECK_STATUS_OUTCOME: Readonly<Record<CheckStatus, CheckOutcome>>;
/** A count of a list's lines by how they count: what a "3 passed, 1 failed" line or an overall verdict reads. */
export interface CheckSummary {
  readonly total: number;
  readonly passed: number;
  readonly failed: number;
  readonly pending: number;
  /** Lines counted as neither passed nor failed. */
  readonly neutral: number;
  /** `failed` when any line failed, else `running` while any still runs, else `passed` (neutral lines do not lower it). */
  readonly verdict: "passed" | "failed" | "running";
}
/**
 * Counts results by how they count. An app status counts as `outcomes[status]` (default `neutral`), so a list whose
 * other lines all passed still reads as passed when one is checked elsewhere or merely limited.
 */
export declare function summarizeChecks(statuses: readonly CheckListStatus[], outcomes?: Readonly<Record<string, CheckOutcome>>): CheckSummary;
//#endregion