import { PresetProps } from "../preset.js";
import { KeyboardEvent, ReactNode } from "react";
//#region src/ui/specials/command-palette.d.ts
/** One command of a `CommandPalette`: its id, label, search terms and how it is shown. */
export interface PaletteCommand<K extends string = string> {
  /** Unique within the list; the palette's result value. */
  readonly id: K;
  readonly label: string;
  /** Rendered instead of `label` (e.g. with the matched letters highlighted); `label` stays the search text. */
  readonly labelContent?: ReactNode;
  /** Heading the command is listed under; ungrouped commands come first. */
  readonly group?: string;
  /** Extra search terms (synonyms, the old name). */
  readonly keywords?: readonly string[];
  /** Display-only key hint on the right (`⌘S`, or key caps); binding it is the caller's job. */
  readonly shortcut?: ReactNode;
  /** A muted second line (a disabled command's reason). */
  readonly detail?: ReactNode;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
}
/** A heading and the commands listed under it, as `groupCommands` returns them. */
export interface PaletteGroup<K extends string> {
  /** Null for the ungrouped commands. */
  readonly heading: string | null;
  readonly commands: readonly PaletteCommand<K>[];
}
/** Commands → groups in order of first appearance, ungrouped first; the order inside a group is the list's. */
export declare function groupCommands<K extends string>(commands: readonly PaletteCommand<K>[]): PaletteGroup<K>[];
/**
 * A host keymap the palette registers its open / close key with, instead of
 * its own `window` listener. Structural, so the overlay kit imports no keymap
 * library; `@kitora/keyboard`'s `keyBinder(keyboard)` returns one.
 */
export interface PaletteKeyBinder {
  /**
   * Binds `shortcut` (the palette's spelling, `mod+k`) to `toggle` until the
   * returned function is called. The binding must also fire while the palette
   * itself is on top, so the same key closes it.
   */
  bind(shortcut: string, toggle: () => void, info: {
    readonly title: string;
  }): () => void;
}
export interface CommandPaletteProps<K extends string = string> extends Omit<PresetProps<K>, "guard" | "modal"> {
  /** The commands to list and search, grouped by their `group`. */
  readonly commands: readonly PaletteCommand<K>[];
  /** Called with the chosen command, then the palette closes with `resolved` (its id); returning exactly `false` keeps it open (a page opened). */
  readonly onRun?: (command: PaletteCommand<K>) => unknown;
  /**
   * Global open key (`mod+k`, `ctrl+shift+p`); `false` = no shortcut. Pressing it again while open closes the palette (`programmatic`).
   * @default "mod+k"
   */
  readonly shortcut?: string | false;
  /** Accessible name; default the catalog's `commandPalette`. */
  readonly title?: string;
  /** Placeholder of the search field; the catalog's `searchCommands` when omitted. */
  readonly placeholder?: string;
  /** Shown when nothing matches; default the catalog's `noCommands`. */
  readonly empty?: ReactNode;
  /** Controlled search text (with `onSearchChange`), e.g. to rank results yourself. */
  readonly search?: string;
  /** Called when the user types in the search field, with the new text. */
  readonly onSearchChange?: (search: string) => void;
  /**
   * Whether `Command`'s own filter runs; `false` lists `commands` in the given order (the caller ranked them).
   * @default true
   */
  readonly shouldFilter?: boolean;
  /** Keys in the search field before `Command` sees them (Backspace on an empty field to leave a page). */
  readonly onInputKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Shown before the search field (the current page). */
  readonly breadcrumb?: ReactNode;
  /** Register `shortcut` through a host keymap instead of a `window` listener (see `PaletteKeyBinder`). */
  readonly binder?: PaletteKeyBinder;
}
/**
 * A searchable command list in a dialog, opened by a global shortcut (`mod+k`) or a trigger; resolves with the chosen command's id.
 * Commands can be grouped, carry key hints and details, and the search can be controlled to rank results yourself.
 */
export declare function CommandPalette<K extends string = string>({ commands, onRun, shortcut, title, placeholder, empty, search, onSearchChange, shouldFilter, onInputKeyDown, breadcrumb, binder, open, defaultOpen, onOpenChange, ...preset }: CommandPaletteProps<K>): import("react/jsx-runtime").JSX.Element;
//#endregion