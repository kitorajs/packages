import { AuditEntry, ChatUser } from "../core/model.js";
import { FieldChange } from "../core/audit.js";
//#region src/ui/audit-log.d.ts
/** Page sizes the selector offers. */
export declare const AUDIT_PAGE_SIZES: readonly [10, 25, 50, 100];
/** Time windows the range chips offer, in hours; `null` = all time. */
export declare const AUDIT_WINDOWS: readonly [{
  readonly id: "24h";
  readonly label: "24h";
  readonly hours: 24;
}, {
  readonly id: "7d";
  readonly label: "7d";
  readonly hours: number;
}, {
  readonly id: "30d";
  readonly label: "30d";
  readonly hours: number;
}, {
  readonly id: "all";
  readonly label: "All";
  readonly hours: null;
}];
export interface AuditLogViewerProps {
  /** The audit records to show; the viewer filters, sorts and pages them. */
  readonly entries: readonly AuditEntry[];
  /** The people the records name, looked up by `actorId` for names and avatars. */
  readonly users: readonly ChatUser[];
  /** The rows per page it starts with; the page size selector changes it. @default 25 */
  readonly initialPageSize?: (typeof AUDIT_PAGE_SIZES)[number];
  /** Reference time for the range chips (tests and demos pin it). */
  readonly now?: number;
  /** Classes for the viewer's root element. */
  readonly className?: string;
  /** The search text (controlled, with `onQueryChange`); uncontrolled from `defaultQuery` when omitted. */
  readonly query?: string;
  /** The search text it starts with when uncontrolled. @default "" */
  readonly defaultQuery?: string;
  /** Called when the search text changes, with the new text. */
  readonly onQueryChange?: (query: string) => void;
  /** The zero-based page (controlled, with `onPageChange`); uncontrolled from `defaultPage` when omitted. */
  readonly page?: number;
  /** The zero-based page it starts on when uncontrolled. @default 0 */
  readonly defaultPage?: number;
  /** Called when the page changes, with the new zero-based page. */
  readonly onPageChange?: (page: number) => void;
}
/** A filterable, paginated audit log table; each row expands into a field-level diff of the change. */
export declare function AuditLogViewer({ entries, users, initialPageSize, now, className, query: queryProp, defaultQuery, onQueryChange, page: pageProp, defaultPage, onPageChange }: AuditLogViewerProps): import("react/jsx-runtime").JSX.Element;
/**
 * First / previous / numbered pages with ellipses / next / last. The `@kitora/ui` pagination parts
 * (nav › list › items, shared ellipsis) with ui ghost buttons in the items (pages are state, not
 * URLs, so no anchors); `pageNumbers` keeps the zero-based window maths.
 */
export declare function Pager({ page, pages, onPage }: {
  /** The current zero-based page. */
  readonly page: number;
  /** How many pages there are. */
  readonly pages: number;
  /** Called when a page button is pressed, with its zero-based page. */
  readonly onPage: (p: number) => void;
}): import("react/jsx-runtime").JSX.Element;
/** Zero-based page numbers to show, `null` for an ellipsis: always first and last, two around the current. */
export declare function pageNumbers(page: number, pages: number): (number | null)[];
/** A field-level diff: path, before (struck, red) and after (green), per changed field. */
export declare function FieldChanges({ changes, className }: {
  /** The changed fields, from `diffRecords`. */
  readonly changes: readonly FieldChange[];
  /** Classes for the table's root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion