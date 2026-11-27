import { Page } from "../core/media.js";
//#region src/ui/pager.d.ts
/** Props for {@link Pager}. */
export interface PagerProps {
  /** The current page from `paginate`: its number, page count and row range. */
  readonly page: Page<unknown>;
  /** Called when a page button is pressed, with the 1-based page number. */
  readonly onPage: (page: number) => void;
  /** Rows per page, shown in the size select. */
  readonly pageSize: number;
  /** The sizes the select offers; the select shows only with `onPageSize`. */
  readonly pageSizes?: readonly number[];
  /** Called when another page size is chosen, with it. */
  readonly onPageSize?: (size: number) => void;
  /** Extra classes for the pager row. */
  readonly className?: string;
}
/** The pager row under a list. */
export declare function Pager({ page, onPage, pageSize, pageSizes, onPageSize, className }: PagerProps): import("react/jsx-runtime").JSX.Element;
//#endregion