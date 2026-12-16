import * as React from "react";
import { ContextualHelpLinkData, ContextualHelpProps, ContextualHelpSectionData } from "@kitora/ui/contextual-help";
//#region src/ui/column-help.d.ts
/**
 * The form a column's meaning (`meta.description`) takes in its header: `"tooltip"` (Kitora's tooltip on the label),
 * `"help"` (the help popover's body, under the column's header as its title; no tooltip) or `"both"`.
 */
export type DataGridColumnMeaning = 'tooltip' | 'help' | 'both';
/** The forms {@link DataGridColumnMeaning} takes. */
export declare const DATA_GRID_COLUMN_MEANINGS: readonly ["tooltip", "help", "both"];
/**
 * A column's help as plain data, the shape a form field's `help` takes: drawn as the ui kit's `ContextualHelp` beside
 * the header's label. Every key is optional; an empty help still shows the header as the panel's title.
 */
export interface DataGridColumnHelpData {
  /** The panel's heading. @default the column's header text (`meta.label`, else a string `header`, else the id) */
  readonly title?: React.ReactNode;
  /** What the column is, under the title; a string with a blank line starts a new paragraph. @default the column's `meta.description` */
  readonly body?: React.ReactNode;
  /** Titled blocks after the body ("Where it comes from", "Example"). */
  readonly sections?: readonly ContextualHelpSectionData[];
  /** "Read more" links at the end; an absolute `http(s)://` address opens in a new tab and says so. Only http(s), mailto and relative addresses are drawn. */
  readonly links?: readonly ContextualHelpLinkData[];
  /** The help button's accessible name. @default `messages.columnHelp` with the header ("About Owner") */
  readonly label?: string;
  /** The panel's side of the button. @default "top" */
  readonly side?: ContextualHelpProps['side'];
  /** The panel's alignment along that side. @default "start" */
  readonly align?: ContextualHelpProps['align'];
  /** The panel's width (a number is px). @default "20rem" */
  readonly width?: number | string;
  /** The panel's height limit before it scrolls (a number is px). @default "28rem" */
  readonly maxHeight?: number | string;
  /** Draw an arrow pointing at the button. @default false */
  readonly arrow?: boolean;
  /** Draw a close button in the panel. @default false */
  readonly closeButton?: boolean;
  /** Also open on pointer hover and keyboard focus. @default false */
  readonly openOnHover?: boolean;
}
/** A column's help: the data above, or a node (text or an element), which becomes the panel's body. */
export type DataGridColumnHelp = DataGridColumnHelpData | React.ReactNode;
/** Whether a `help` value is the data form (a plain object that is not an element or a list). */
export declare function isColumnHelpData(help: DataGridColumnHelp): help is DataGridColumnHelpData;
/** Whether a help value has something to show. */
export declare function hasColumnHelp(help: DataGridColumnHelp | undefined): boolean;
/** What a header shows for its meaning: the tooltip's content (or null) and the help panel's data (or null). */
export interface ResolvedColumnMeaning {
  /** The tooltip on the label, or null. */
  tip: React.ReactNode | null;
  /** The help panel, its title and body filled in, or null for no help button. */
  help: (DataGridColumnHelpData & {
    title: React.ReactNode;
  }) | null;
}
/**
 * Decides what a header shows from a column's (or group's) `description` and `help` and the form in effect. The
 * description is the tooltip in `"tooltip"` and `"both"`; it is the help's body in `"help"` and `"both"` (and in any form
 * when a `help` without a body is given). A given `help` always shows its button.
 */
export declare function resolveColumnMeaning({ description, help, title, meaning }: {
  /** The column's `meta.description` (a group's `description`). */
  description: React.ReactNode;
  /** The column's `meta.help` (a group's `help`). */
  help: DataGridColumnHelp | undefined;
  /** The header's text, the panel's title when the help names none. */
  title: React.ReactNode;
  /** The form in effect (`useDataGridColumnMeaning`). */
  meaning: DataGridColumnMeaning;
}): ResolvedColumnMeaning;
/**
 * The form a column's meaning takes: the column's own `meta.meaning`, else the grid's `columnMeaning`, else
 * `DataGridUIProvider columnMeaning`, else `"help"` when the app turned tooltips off (`UIDefaultsProvider iconButton={{
 * name: "label" }}`), else `"tooltip"`. Pass the column's and the grid's settings; the provider is read here.
 */
export declare function useDataGridColumnMeaning(gridMeaning?: DataGridColumnMeaning): (columnMeaning?: DataGridColumnMeaning) => DataGridColumnMeaning;
/** Whether a link address is safe to draw (http(s), mailto, or a relative address), as a form field's help requires. */
export declare function isSafeColumnHelpHref(href: string): boolean;
/** Fills `{column}` in a message with the header's text. */
export declare function columnHelpLabel(template: string, header: string): string;
/** The classes of the help button in a header: a 16px "?" like the column menu's button, with a larger hit area on touch. */
export declare const COLUMN_HELP_BUTTON_CLASS = "relative size-4 shrink-0 rounded text-muted-foreground/80 hover:bg-muted hover:text-foreground pointer-coarse:after:absolute pointer-coarse:after:-inset-2 [&_svg]:size-3";
/**
 * A column's (or group's) help button and panel: `ContextualHelp` from the resolved help data. `name` is the button's
 * accessible name; the header's own name never includes it (the button sits beside the label, not in it).
 */
export declare function ColumnHelpButton({ help, name, className }: {
  /** The resolved help (`resolveColumnMeaning(...).help`). */
  help: DataGridColumnHelpData & {
    title: React.ReactNode;
  };
  /** The button's accessible name ("About Owner"); the help's own `label` wins. */
  name: string;
  /** Classes on the button. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Whether `ColumnMeaningBlock` draws a text block (a description, a help body or sections), which a menu can name in `aria-describedby`; links alone draw none. */
export declare function hasColumnMeaningText(description: React.ReactNode, help: DataGridColumnHelp | undefined): boolean;
/**
 * The column's meaning as a block of text for a menu (the column menu's top): the description, the help's own body when
 * it adds one, its sections, and its links as menu items (so the keyboard reaches them). Renders nothing without either.
 */
export declare function ColumnMeaningBlock({ description, help, id, className }: {
  /** The column's `meta.description`. */
  description: React.ReactNode;
  /** The column's `meta.help`. */
  help: DataGridColumnHelp | undefined;
  /** The id of the text block (the menu names it in `aria-describedby`). */
  id?: string;
  /** Classes on the text block. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The text a columns panel shows as a column's second line: its description, else its help's body. */
export declare function columnMeaningLine(description: React.ReactNode, help: DataGridColumnHelp | undefined): React.ReactNode;
//#endregion