import { FacetResult, FacetSelection, Page } from "../core/search.js";
import { SelectOption } from "./parts.js";
//#region src/ui/results.d.ts
/** Display label for a facet value (e.g. "doc" → "Documents"); the raw value when absent. */
export type FacetValueLabel = (facetId: string, value: string) => string;
export interface FacetPanelProps {
  /** The facets with their value counts (`facetCounts`, or `runSearch`'s `facets`). */
  readonly facets: readonly FacetResult[];
  /** Called when a value's checkbox is toggled, with the facet id and the value. */
  readonly onToggle: (facetId: string, value: string) => void;
  /** Called when "Clear all" is pressed; without it there is no such button. */
  readonly onClear?: () => void;
  /** Display label per facet value; the raw value when omitted. */
  readonly valueLabel?: FacetValueLabel;
  /**
   * Values shown before "Show more".
   * @default 5
   */
  readonly limit?: number;
  /**
   * Facets with more values than this get a filter box.
   * @default 8
   */
  readonly filterAbove?: number;
  /**
   * Whether values with a zero count that are not selected are hidden.
   * @default true
   */
  readonly hideEmpty?: boolean;
  /** Classes merged onto the panel's root element. */
  readonly className?: string;
}
/** The facets sidebar. Counts are disjunctive (see `facetCounts`), so picking one value never hides its siblings. */
export declare function FacetPanel({ facets, onToggle, onClear, valueLabel, limit, filterAbove, hideEmpty, className }: FacetPanelProps): import("react/jsx-runtime").JSX.Element;
/** The selected facet values as removable chips, with Clear all. Renders nothing when no filter is on. */
export declare function ActiveFilters({ selection, facets, onToggle, onClear, valueLabel, className }: {
  /** The selected values per facet; one chip each. */
  readonly selection: FacetSelection;
  /** The facets, read for their labels. */
  readonly facets: readonly FacetResult[];
  /** Called when a chip's remove button is pressed, with the facet id and the value. */
  readonly onToggle: (facetId: string, value: string) => void;
  /** Called when "Clear all" is pressed; without it there is no such button. */
  readonly onClear?: () => void;
  /** Display label per facet value; the raw value when omitted. */
  readonly valueLabel?: FacetValueLabel;
  /** Classes merged onto the chip row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Default page-size choices. */
export declare const PAGE_SIZES: readonly [10, 25, 50, 100];
export interface ResultsPaginationProps {
  /** The current page and its counts (a `Page` from `paginate` or `runSearch`). */
  readonly page: Pick<Page<unknown>, "page" | "pageCount" | "total" | "from" | "to" | "pageSize">;
  /** Called when a page button is pressed, with the 1-based page. */
  readonly onPage: (page: number) => void;
  /** Called when a page size is picked, with the size; without it there is no page-size select. */
  readonly onPageSize?: (size: number) => void;
  /**
   * The page sizes the select offers.
   * @default [10, 25, 50, 100]
   */
  readonly pageSizes?: readonly number[];
  /**
   * Pages shown either side of the current one.
   * @default 1
   */
  readonly siblings?: number;
  /**
   * Noun for the range label ("1–10 of 240 results").
   * @default "results"
   */
  readonly noun?: string;
  /**
   * Formats the range numbers; the default calls `toLocaleString()`.
   * @default `localeNumber`
   */
  readonly formatNumber?: (value: number) => string;
  /** Classes merged onto the strip's root element. */
  readonly className?: string;
}
/**
 * The page strip: "1–10 of 240", page size, and first / prev / numbered pages / next / last. Below 24rem (a phone) the
 * First and Last buttons are left out so the strip fits: the numbered window always shows page 1 and the last page.
 */
export declare function ResultsPagination({ page, onPage, onPageSize, pageSizes, siblings, noun, formatNumber, className }: ResultsPaginationProps): import("react/jsx-runtime").JSX.Element;
/** "Sort: Relevance ▾" over a list of sort options. */
export declare function SortSelect({ value, options, onChange, className }: {
  /** The id of the active sort option. */
  readonly value: string;
  /** The sort options, in display order. */
  readonly options: readonly SelectOption[];
  /** Called when a sort is picked, with its id. */
  readonly onChange: (value: string) => void;
  /** Classes merged onto the wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion