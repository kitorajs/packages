import { Autocomplete } from "@kitora/primitives/react";
import * as React from "react";
//#region src/command.d.ts
/** Scores a row against the search: 0 hides it, anything above lists it. `keywords` are the row's extra search terms. */
export type CommandFilter = (value: string, search: string, keywords?: readonly string[]) => number;
/** What `useCommandContext` returns inside `Command`: the search, whether it filters, the score function, the row store and the setter. */
interface CommandContextValue {
  /** The search text, trimmed (what filters). */
  readonly search: string;
  /** Whether rows are filtered by the search (`shouldFilter`). */
  readonly filtering: boolean;
  readonly score: CommandFilter;
  readonly store: CommandStore;
  /** The input's `value` / `onValueChange`, when it has them (the search is then controlled there, as in cmdk). */
  readonly inputControl: React.RefObject<CommandInputControl | null>;
  readonly setSearch: (search: string) => void;
  /** The root's `label`: the search field's accessible name unless it has its own. */
  readonly label: string | undefined;
}
interface CommandInputControl {
  readonly controlled: boolean;
  readonly onValueChange: ((search: string) => void) | undefined;
}
/** The enclosing `Command`'s state, for a part of your own; `part` names the caller in the error thrown outside a `Command`. */
declare function useCommandContext(part: string): CommandContextValue;
/**
 * Which rows are listed and which `CommandLoading` rows are mounted, outside React state so a row's report does not re-render every other row: a group subscribes to
 * its own count, `CommandEmpty` to the total. A row reports in a layout effect, so the counts are right before the browser paints.
 */
declare class CommandStore {
  private readonly listed;
  private readonly loading;
  private readonly listeners;
  subscribe: (listener: () => void) => (() => void);
  private emit;
  report(id: string, group: string | null, listed: boolean): void;
  remove(id: string): void;
  count: () => number;
  countIn(group: string): number;
  /** A `CommandLoading` row is mounted (or its label changed); `null` when it unmounts. */
  setLoading(id: string, label: string | null): void;
  isLoading: () => boolean;
  /** What the status region announces: the label of the newest mounted `CommandLoading`, or nothing. */
  loadingLabel: () => string;
}
/** A command menu: a search field over a filtered list of runnable rows, with cmdk's API on the primitives' Autocomplete. For a modal palette use the overlay kit's `CommandPalette`. */
declare function Command({ className, children, label, shouldFilter, filter, value, defaultValue, onValueChange, loop, disablePointerSelection, ...props }: Omit<React.ComponentProps<"div">, "defaultValue" | "value"> & {
  /** The menu's accessible name, given to the search field (not shown). Or give `CommandInput` its own `aria-label`. */
  label?: string;
  /** Whether the rows are filtered by the search; `false` lists every row (the caller ranked or filtered them). @default true */
  shouldFilter?: boolean;
  /** Scores a row against the search (0 hides it). Default: the primitives' collator `contains` on the value and the keywords. */
  filter?: CommandFilter;
  /** The highlighted row's value (controlled). */
  value?: string;
  /** The row highlighted first (uncontrolled). Default: the first row. */
  defaultValue?: string;
  /** Called with the highlighted row's value when it changes. */
  onValueChange?: (value: string) => void;
  /** Whether ↑ on the first row goes to the last and ↓ on the last to the first. @default false */
  loop?: boolean;
  /** Whether moving the pointer over rows leaves the highlight where it is. @default false */
  disablePointerSelection?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The command menu's search field, with a search icon; its text filters the rows. */
declare function CommandInput({ className, value, onValueChange, ...props }: Omit<Autocomplete.Input.Props, "value" | "className" | "defaultValue"> & {
  /** Classes for the search field itself (not its wrapper). */
  className?: string;
  /** The search text (controlled). */
  value?: string;
  /** Called with the search text as it is typed. */
  onValueChange?: (search: string) => void;
}): import("react/jsx-runtime").JSX.Element;
/** The command menu's scrolling list of rows (`role="listbox"`). */
declare function CommandList({ className, label, ...props }: Omit<Autocomplete.List.Props, "className"> & {
  /** Classes for the scrolling list. */
  className?: string;
  /** The listbox's accessible name. @default "Suggestions" */
  label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Shown while no row is listed (nothing matches the search, or there are no rows), and not while a `CommandLoading` is mounted. */
declare function CommandEmpty({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element | null;
/**
 * A "Loading…" row for results that are on their way (a search that loads). While it is mounted `CommandEmpty` stays hidden, and its `label` is announced politely
 * by the root's status region (the visible row itself is presentational: the list may own only options and groups). `children` replace the visible text (a spinner).
 */
declare function CommandLoading({ className, label, children, ...props }: React.ComponentProps<"div"> & {
  /** What a screen reader hears, and the row's text when there are no `children`. @default "Loading…" */
  label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A group of command rows under an optional heading; hides while the search leaves none of its rows. */
declare function CommandGroup({ className, heading, forceMount, value, children, ...props }: Omit<Autocomplete.Group.Props, "className" | "items"> & {
  /** Classes for the group. */
  className?: string;
  /** The group's heading: shown, and its accessible name. */
  heading?: React.ReactNode;
  /** Whether the group (and every row in it) stays listed whatever the search. @default false */
  forceMount?: boolean;
  /** An identifier for the group, written as `data-value`. */
  value?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A rule between groups: presentational (a listbox may own only options and groups, so a `role="separator"` here is reported by axe as aria-required-children).
 * It hides while the user is searching unless `alwaysRender` is set.
 */
declare function CommandSeparator({ className, alwaysRender, ...props }: React.ComponentProps<"div"> & {
  /** Whether the rule stays while the user is searching. @default false */
  alwaysRender?: boolean;
}): import("react/jsx-runtime").JSX.Element | null;
/** One runnable row of the command menu; hidden while it does not match the search. */
declare function CommandItem({ className, children, value: valueProp, keywords, onSelect, disabled, forceMount: forceMountProp, onClick, ...props }: Omit<Autocomplete.Item.Props, "className" | "value" | "onSelect" | "index" | "label"> & {
  /** Classes for the row. */
  className?: string;
  /** The row's value: what the search matches, what `onSelect` and the root's `value` carry. Default: the row's text. */
  value?: string;
  /** Extra search terms (synonyms, the old name). */
  keywords?: readonly string[];
  /** Called with the row's value when it is run (Enter or a press). Not called while `disabled`. */
  onSelect?: (value: string) => void;
  /** Whether the row cannot run (it is still listed and announced). @default false */
  disabled?: boolean;
  /** Whether the row stays listed whatever the search. @default false */
  forceMount?: boolean;
}): import("react/jsx-runtime").JSX.Element | null;
/** A row's muted second line (a detail, a disabled row's reason). It is the row's description (`aria-describedby`) and left out of its name. */
declare function CommandItemDescription({ className, id: idProp, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** A row's keyboard shortcut hint, at the row's end. */
declare function CommandShortcut({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Command, type CommandContextValue, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandItemDescription, CommandList, CommandLoading, CommandSeparator, CommandShortcut, useCommandContext };