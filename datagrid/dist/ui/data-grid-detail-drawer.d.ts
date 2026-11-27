import * as React from "react";
import { SheetWidth } from "@kitora/overlay";
//#region src/ui/data-grid-detail-drawer.d.ts
export interface DataGridDetailDrawerProps<TRow> {
  /** Drawer title — derive from the row. Default: row id. */
  title?: (row: TRow) => React.ReactNode;
  /** Optional supporting line under the title. */
  description?: (row: TRow) => React.ReactNode;
  /** Body content — caller decides which fields render and how. */
  body: (row: TRow) => React.ReactNode;
  /** Footer slot — typically holds an "Open full page" link. */
  footer?: (row: TRow) => React.ReactNode;
  /**
   * Sheet width: the overlay kit's token (`sm` 320, `md` 400, `lg` 560, `xl` 720) or px.
   * @default "md"
   */
  width?: SheetWidth;
  /**
   * Show ↑/↓ buttons that step to the previous / next row of the current page.
   * @default true
   */
  stepper?: boolean;
  /** Extra classes on the sheet's scrolling body. */
  className?: string;
}
/**
 * Right-side (logical end) detail sheet on the overlay kit, driven by
 * `useDataGridUI().detailRowId`. Set the id from any row click handler —
 * `<DataGrid onRowClick={(r) => setDetailRowId(getRowId(r))}>` — to open the
 * sheet with that row; ↑/↓ in the header step through the current page's rows
 * without closing it.
 *
 * Reads the live row from `useDataGrid().rows` so mutations refresh in place.
 * Deep linking stays with the host: the grid is router-agnostic, so a page
 * that wants `?row=…` syncs `detailRowId` with its own search params (or uses
 * the overlay kit's `routeOverlay`) rather than the grid importing a router.
 */
export declare function DataGridDetailDrawer<TRow>({ title, description, body, footer, width, stepper, className }: DataGridDetailDrawerProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion