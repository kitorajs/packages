//#region src/ui/data-grid-search.d.ts
export interface DataGridSearchProps {
  /** Placeholder of the input; the adapter's `search.placeholder` when omitted. */
  placeholder?: string;
  /** Extra classes for the input's wrapper. */
  className?: string;
  /** Ref to the input element. */
  inputRef?: React.Ref<HTMLInputElement>;
}
/**
 * Wired search input — reads `search` from the UI provider, placeholder
 * from the adapter's `search.placeholder`. Hides itself entirely when the
 * adapter doesn't expose `search`.
 */
export declare function DataGridSearch({ placeholder, className, inputRef }: DataGridSearchProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion