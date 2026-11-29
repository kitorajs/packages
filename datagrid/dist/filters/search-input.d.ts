import * as React from "react";
//#region src/filters/search-input.d.ts
interface Props {
  /** The search query. */
  value: string;
  /** Called with the new query after the debounce, or at once when the field is emptied. */
  onChange: (value: string) => void;
  /**
   * Placeholder of the input.
   * @default "Search…"
   */
  placeholder?: string;
  /**
   * Milliseconds after the last keystroke before onChange; 0 sends every keystroke at once.
   * @default 300
   */
  debounce?: number;
  /** Extra classes for the input's wrapper. */
  className?: string;
  /** Ref to the input element. */
  inputRef?: React.Ref<HTMLInputElement>;
}
/**
 * Debounced full-text search input. Local on-screen value stays snappy
 * while the upstream `onChange` is deferred — no refetch per keystroke.
 *
 * Drawn by `@kitora/ui`'s `SearchInput` (icon, clear button, focus ring);
 * the grid adds the debounce and its live key hint, which follows the user's
 * remap through the keyboard kit, so it sits over the field rather than in
 * SearchInput's static `shortcut` slot. Emptying the field (the clear button
 * or deleting the text) reaches `onChange` at once, like before: no debounce
 * on a reset.
 */
export declare function FilterSearchInput({ value, onChange, placeholder, debounce, className, inputRef }: Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};