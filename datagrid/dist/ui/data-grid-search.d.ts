//#region src/ui/data-grid-search.d.ts
export interface DataGridSearchProps {
  /** Placeholder of the input; the adapter's `search.placeholder` when omitted. */
  placeholder?: string;
  /** Extra classes for the input's wrapper. */
  className?: string;
  /** Ref to the input element. */
  inputRef?: React.Ref<HTMLInputElement>;
  /** Milliseconds to wait after the last keystroke; the adapter's `search.debounce` when omitted (300, or 0 in memory). */
  debounce?: number;
}
/**
 * Wired search input — reads `search` from the UI provider, placeholder
 * from the adapter's `search.placeholder`. Hides itself entirely when the
 * adapter doesn't expose `search`.
 */
export declare function DataGridSearch({ placeholder, className, inputRef, debounce }: DataGridSearchProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion