//#region src/keyboard/use-selection-mode.d.ts
/** What `useDataGridSelectMode` returns: whether select mode is on and functions to force or reset it. */
export interface UseDataGridSelectModeResult {
  /** Live boolean — `true` when in select mode. */
  selectMode: boolean;
  /** Force select mode on (Apple-style toolbar enter). */
  enter: () => void;
  /** Force select mode off — clears the explicit override too. */
  exit: () => void;
  /** Drop the explicit override; revert to auto-derived behavior. */
  reset: () => void;
}
/** Derives a "select mode" flag from the selection count (on while anything is selected), with an explicit override for a toolbar toggle. */
export declare function useDataGridSelectMode(selectedCount: number): UseDataGridSelectModeResult;
//#endregion