import { ActivityEvent, AuditEntry, AuditValue } from "./model.js";
//#region src/core/audit.d.ts
/** The closed set of change kinds a diff row can be. */
export declare const CHANGE_KINDS: readonly ["added", "removed", "changed"];
/** One kind of field change in an audit diff: `added`, `removed` or `changed`. */
export type ChangeKind = (typeof CHANGE_KINDS)[number];
/** One row of an audit diff: a field path, how it changed, and its values before and after. */
export interface FieldChange {
  /** Dotted path into the record (`address.city`, `tags.2`). */
  readonly path: string;
  readonly kind: ChangeKind;
  readonly before?: AuditValue;
  readonly after?: AuditValue;
}
/**
 * Field-level changes between two snapshots, walking nested objects into dotted paths. Arrays
 * compare as whole values (an audit row reads "tags: [a, b] → [a, c]", not per-index noise).
 * A create (no `before`) lists every field as added; a delete lists every field as removed.
 */
export declare function diffRecords(before: AuditEntry["before"], after: AuditEntry["after"], prefix?: string): FieldChange[];
/** One value as a short single-line string for a diff cell. */
export declare function formatAuditValue(v: AuditValue | undefined): string;
/** The facets an audit log is filtered on; every facet that is set must match. */
export interface AuditFilter {
  /** Free text matched against action, resource, label, actor id and ip. */
  readonly query?: string;
  readonly actorIds?: readonly string[];
  /** Action prefixes: `user` matches `user.create` and `user.role.update`. */
  readonly actions?: readonly string[];
  readonly resourceTypes?: readonly string[];
  /** Inclusive epoch ms bounds. */
  readonly from?: number;
  readonly to?: number;
}
/** Entries matching every set facet of the filter, newest first. */
export declare function filterAudit(entries: readonly AuditEntry[], filter: AuditFilter, actorName?: (id: string) => string): AuditEntry[];
/** The distinct top-level action groups (`user`, `billing`) across entries, for the filter menu. */
export declare function actionGroups(entries: readonly AuditEntry[]): string[];
/** Activity events bucketed by local day, newest day first, for a feed with day headings. */
export declare function groupActivityByDay(events: readonly ActivityEvent[], timeZone?: string): {
  readonly dayStart: number;
  readonly events: readonly ActivityEvent[];
}[];
//#endregion