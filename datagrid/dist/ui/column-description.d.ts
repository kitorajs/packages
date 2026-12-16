import * as React from "react";
//#region src/ui/column-description.d.ts
/** Whether a description has something to show. */
export declare function hasDescription(description: React.ReactNode): boolean;
/** Joins `aria-describedby` ids, dropping empty ones. */
export declare function joinIds(...ids: (string | undefined)[]): string | undefined;
/** A DOM id for one column's description, from the grid's own id and the column's place (ids may hold spaces). */
export declare function columnDescriptionId(gridId: string, key: string): string;
/** One description a header names: the id it is named by and the text. */
export interface HeaderDescription {
  id: string;
  description: React.ReactNode;
}
/**
 * The column and group descriptions of a grid that has any, from its visible columns and its header-group cells (a
 * group split in two by a pin or a reorder is listed once).
 */
export declare function headerDescriptions(gridId: string, columns: readonly {
  id: string;
  meta?: {
    description?: React.ReactNode;
  };
}[], groupCells?: readonly {
  group?: {
    id: string;
    description?: string;
  } | null;
}[]): HeaderDescription[];
/**
 * The hidden texts the headers name in `aria-describedby`, in one hidden element beside the table rather than in the
 * header cells, so a header's text stays its label alone (what a copy, an export or a drag label reads).
 */
export declare function ColumnDescriptions({ items }: {
  /** The headers' descriptions, each with the id its header names. */
  items: readonly HeaderDescription[];
}): import("react/jsx-runtime").JSX.Element | null;
/** The classes a focusable label takes when the column does not sort (a tab stop only because it has a description). */
export declare const COLUMN_DESCRIPTION_LABEL_CLASS = "rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [text-transform:inherit]";
/**
 * The header's label as the tooltip's trigger: `render` is the element that takes focus (the sort button, or a span made
 * focusable), the children its content. Without a description it renders `render` with the children as it was.
 */
export declare function ColumnDescriptionTip({ description, descriptionId, render, children, className, cut }: {
  /** The column's (or group's) `description`; empty renders `render` as it is. */
  description: React.ReactNode;
  /** The id of the hidden description text (`ColumnDescriptions`). */
  descriptionId: string;
  /** The element that takes focus: the sort button, or a span made focusable. */
  render: React.ReactElement<{
    'aria-describedby'?: string;
    className?: string;
    children?: React.ReactNode;
  }>;
  /** The header's label. */
  children: React.ReactNode;
  /** Classes on the tooltip. */
  className?: string;
  /**
   * The label may be cut (`render` has a `truncate` class, a header group in a fixed width): it is then measured, and
   * while it is cut the tooltip shows the whole label above the description, so one bubble shows both.
   * @default false
   */
  cut?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion