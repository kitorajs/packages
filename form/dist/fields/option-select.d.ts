import { SelectOption } from "./fields.js";
import { ReactNode } from "react";
import { DisplayItem, SelectProps } from "@kitora/collections/ui";
//#region src/fields/option-select.d.ts
/** A select option as a collections item: the string `label` drives typeahead, `node` is what the row and the field draw. */
export interface OptionSelectItem extends DisplayItem<OptionSelectItem> {
  readonly node: ReactNode;
}
/** The collections items for a `SelectOption` list. */
export declare function optionSelectItems(options: readonly SelectOption[]): OptionSelectItem[];
export interface OptionSelectProps extends Omit<SelectProps<OptionSelectItem>, "items" | "value" | "defaultValue" | "onChange" | "renderItem" | "renderValue"> {
  /** The choices to list. */
  readonly options: readonly SelectOption[];
  /** The selected value; empty or undefined shows the placeholder. */
  readonly value: string | undefined;
  /** Never called with null: the kit's clear stays off, a select stores a string. */
  readonly onChange: (value: string) => void;
}
/**
 * From this many options a choice field's list is a virtual window (only the rows in view are mounted; the keys still
 * reach every option): the select, the combobox and the multi-select. Mounting every row of a few hundred options
 * (countries, time zones, currencies) made each open take a third of a second in development.
 */
export declare const VIRTUAL_OPTIONS_FROM = 100;
/** `Select` over `SelectOption`s; see the file header. */
export declare function OptionSelect({ options, value, onChange, ...rest }: OptionSelectProps): import("react/jsx-runtime").JSX.Element;
//#endregion