import { LoadOptionsFn } from "../../types.js";
import { ControlProps } from "./types.js";
//#region src/filters/controls/relation-control.d.ts
/** Picks one related record from options loaded as the user types. */
export declare function RelationControl({ value, onChange, onCommit, loadOptions, searchPlaceholder, onLabelsChange }: ControlProps<string | undefined> & {
  /** Loads the options that match the typed query. */
  loadOptions: LoadOptionsFn;
  /** Placeholder of the search box. */
  searchPlaceholder?: string;
  /** Called with the labels of the picked ids, so pills can show names. */
  onLabelsChange?: (labels: Record<string, string>) => void;
}): import("react/jsx-runtime").JSX.Element;
/** Picks several related records from options loaded as the user types. */
export declare function RelationMultiControl({ value, onChange, onCommit, loadOptions, searchPlaceholder, onLabelsChange }: ControlProps<string[]> & {
  /** Loads the options that match the typed query. */
  loadOptions: LoadOptionsFn;
  /** Placeholder of the search box. */
  searchPlaceholder?: string;
  /** Called with the labels of the picked ids, so pills can show names. */
  onLabelsChange?: (labels: Record<string, string>) => void;
}): import("react/jsx-runtime").JSX.Element;
//#endregion