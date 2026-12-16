import { DataGridEditHintSetting } from "../ui-provider.js";
import * as React from "react";
//#region src/ui/edit-hint.d.ts
/** What a grid's body cells read for their cut texts (`UIDefaultsProvider truncatedText`): measured on rest, no observer per row. One object, so the provider's value never changes. */
export declare const BODY_TRUNCATED_TEXT: {
  readonly measure: "rest";
};
/** The attribute every editable cell's display control carries (the element the hint points at). */
export declare const EDIT_DISPLAY_ATTR = "data-dg-edit-display";
/** The attribute on the hint's tooltip popup. */
export declare const EDIT_HINT_ATTR = "data-dg-edit-hint";
/** Gives the rows under it the grid's hint id (`useDataGridEditHint().id`). */
export declare const EditHintIdProvider: React.Provider<string | null>;
/** The id an editable cell names in `aria-describedby`, or null when the grid's hint is off. */
export declare function useEditHintId(): string | null;
/** Gives the rows under it whether the grid's hint tooltip is on (`useDataGridEditHint().tip`). */
export declare const EditHintTipProvider: React.Provider<boolean>;
/**
 * The attributes an editable cell's display takes: while the grid's hint shows in its tooltip, the display owns the
 * whole text of a cut text inside it (`TRUNCATED_TEXT_OWNER_ATTR`), so the one bubble shows both.
 */
export declare function useEditHintDisplayProps(): Record<string, string> | null;
/**
 * The edit hint in effect, as `useDataGridEditHint` takes it: the grid's `editHint`, else `DataGridUIProvider editHint`,
 * else `"description"` when the app turned tooltips off (`UIDefaultsProvider iconButton={{ name: "label" }}`), else `true`.
 */
export declare function useDataGridEditHintSetting(gridEditHint?: DataGridEditHintSetting): {
  enabled: boolean;
  tooltip: boolean;
};
/**
 * The grid's edit hint: `root` is the grid's outer element (its pointer and focus events drive the one tooltip).
 * Returns the description id for the cells (null when off; give it to the rows with `EditHintIdProvider`) and the hint's two elements
 * (the hidden description and the tooltip) to render inside the grid.
 */
export declare function useDataGridEditHint({ root, enabled, tooltip, text }: {
  /** The grid's outer element. */
  root: HTMLElement | null;
  /** Whether the hint is on: the cells' accessible description (`useDataGridEditHintSetting().enabled`). */
  enabled: boolean;
  /**
   * Whether it also shows in the tooltip; false keeps only the accessible description (`useDataGridEditHintSetting().tooltip`).
   * @default true
   */
  tooltip?: boolean;
  /** The words (`messages.editHint`). */
  text: string;
}): {
  id: string | null;
  tip: boolean;
  node: React.ReactNode;
};
//#endregion