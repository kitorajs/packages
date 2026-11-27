import { RecentStore } from "./recents.js";
import { KeyboardEvent, ReactNode } from "react";
//#region src/ui/palette.d.ts
/** One row a provider returns for a query. */
export interface PaletteProviderItem {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly keywords?: readonly string[];
  run(): void;
}
/** A source of palette rows besides commands (K128): issues, files, people. */
export interface PaletteProvider {
  readonly id: string;
  /** The root page row that opens it, and its page's title (`Go to issue…`). */
  readonly title: string;
  /** Typing this first on the root page jumps into the provider (`#`). */
  readonly prefix?: string;
  readonly placeholder?: string;
  items(query: string): readonly PaletteProviderItem[];
}
/** A row in the shape the overlay kit's `CommandPalette` takes (`PaletteCommand`), structurally. */
export interface PaletteItem {
  readonly id: string;
  readonly label: string;
  readonly labelContent?: ReactNode;
  readonly group?: string;
  readonly keywords?: readonly string[];
  readonly shortcut?: ReactNode;
  readonly detail?: ReactNode;
  readonly disabled?: boolean;
}
/** Props for `CommandPalette` (`@kitora/overlay`): spread them onto it. */
export interface RegistryPaletteProps {
  /** The rows of the current page, already ranked (recents, providers, commands or a provider's results). */
  readonly commands: readonly PaletteItem[];
  /** Returns `false` to keep the palette open (a provider row opened its page). */
  readonly onRun: (item: PaletteItem) => false | undefined;
  /** The search field's text. */
  readonly search: string;
  /** Called when the search text changes, with the new text. */
  readonly onSearchChange: (search: string) => void;
  /** Always `false`: the hook ranks rows itself, so the palette's own filter is off. */
  readonly shouldFilter: false;
  /** Called on a key in the search field; Backspace in an empty field goes back to the root page. */
  readonly onInputKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** The open provider page's title above the field, `null` on the root page. */
  readonly breadcrumb: ReactNode;
  /** The search field's placeholder: the provider's, or a hint naming each provider prefix. */
  readonly placeholder: string;
}
/** Options for `useCommandPalette`: result providers, the recents store and how many recents to list. */
export interface CommandPaletteOptions {
  /** Sources of rows besides commands (issues, files, people), each a page of its own. */
  readonly providers?: readonly PaletteProvider[];
  /** Default: an in-memory store per hook. */
  readonly recents?: RecentStore;
  /**
   * How many recent commands to list on the root page.
   * @default 5
   */
  readonly recentCount?: number;
  /** Called after a command ran from the palette. */
  readonly onRan?: (id: string) => void;
}
/** What `useCommandPalette` returns: the palette props and a reset. */
export interface CommandPaletteState {
  /** Spread onto the overlay kit's `CommandPalette`. */
  readonly props: RegistryPaletteProps;
  /** Back to the root page with an empty field (call when the palette closes). */
  reset(): void;
}
/** Group headings the palette uses. */
export declare const PALETTE_GROUPS: {
  readonly recent: "Recently used";
  readonly providers: "Go to";
  readonly results: "Results";
};
/** Registry-fed props for the overlay kit's `CommandPalette` (K109). */
export declare function useCommandPalette(options?: CommandPaletteOptions): CommandPaletteState;
//#endregion