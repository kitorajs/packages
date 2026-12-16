//#region src/core/check-list.d.ts
/**
 * Every built-in result a check can show: the four a check moves through (`running`, then `passed`, `failed` or
 * `skipped`), then the two that are neither a pass nor a failure (`elsewhere`, `limited`).
 */
export declare const CHECK_STATUSES: readonly ["running", "passed", "failed", "skipped", "elsewhere", "limited"];
/**
 * One check's built-in result:
 * - `running`: being checked now.
 * - `passed` / `failed`: checked here, with that result.
 * - `skipped`: not checked (an earlier check failed, or it has not run yet).
 * - `elsewhere`: not checked by this list because another check answers it (the description says which); it ran nowhere
 *   here and nothing failed. (`delegated` is its old name, still accepted: {@link DelegatedCheckStatus}.)
 * - `limited`: checked, and something optional is missing (a permission only a side feature needs); the main job still
 *   works, so it is no failure and no full pass.
 */
export type CheckStatus = (typeof CHECK_STATUSES)[number];
/**
 * The first name of `elsewhere`, shipped briefly and still accepted everywhere a status is: it looks, reads and counts
 * exactly like `elsewhere`.
 * @deprecated Use `"elsewhere"`.
 */
export type DelegatedCheckStatus = "delegated";
/**
 * Old status names and the built-in status each now means.
 * @deprecated Only for code that still writes an old name; new code uses the names in {@link CHECK_STATUSES}.
 */
export declare const CHECK_STATUS_ALIASES: Readonly<Record<DelegatedCheckStatus, CheckStatus>>;
/** The built-in status a name means: an old name (`delegated`) becomes the current one, anything else stays. */
export declare function canonicalCheckStatus<S extends string>(status: S): S | CheckStatus;
/** A built-in table keyed by status that also answers for the old name, so code reading `delegated` keeps working. */
type WithAlias<T> = Readonly<Record<CheckStatus, T>> & {
  /** @deprecated Read `elsewhere`. */
  readonly delegated: T;
};
/**
 * A line's status: a built-in {@link CheckStatus}, or a status the app defines (its icon, tone and spoken name are given
 * to the list as a `CheckStatusDefinition`). The built-in names keep their autocompletion.
 */
export type CheckListStatus = CheckStatus | DelegatedCheckStatus | (string & {});
/** The spoken (visually hidden) name of each result; the icon and its colour are never the only signal. */
export declare const CHECK_STATUS_LABELS: WithAlias<string>;
/**
 * How a result counts in a summary of the list: `pass`, `fail`, `pending` (still running) or `neutral` (counted as
 * neither passed nor failed: `skipped`, `elsewhere`, `limited`, and any app status that does not say otherwise).
 */
export type CheckOutcome = "pass" | "fail" | "pending" | "neutral";
/** How each built-in result counts (see {@link CheckOutcome}). */
export declare const CHECK_STATUS_OUTCOME: WithAlias<CheckOutcome>;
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
export {};