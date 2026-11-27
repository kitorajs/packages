import { JsonLine, JsonPath, JsonSearchResult, JsonValue } from "../core/json.js";
import { KeyboardEvent, RefObject } from "react";
//#region src/react/json-tree.d.ts
/** The data attribute each row carries with its path key, so focus can find a row after a re-render. */
export declare const JSON_ROW_ATTR = "data-path-key";
/** Options for `useJsonTree`: the value, the open containers and the search query (each controlled or not), and the select callback. */
export interface UseJsonTreeOptions {
  /** The JSON value to show. */
  readonly value: JsonValue;
  /**
   * Containers open on first render when uncontrolled, by depth (root = 0).
   * @default 2
   */
  readonly defaultExpandDepth?: number | undefined;
  /** Controlled open containers, as path keys (`pathKey(path)`). */
  readonly expanded?: ReadonlySet<string> | undefined;
  /** Open containers on first render when uncontrolled, as path keys; overrides `defaultExpandDepth`. */
  readonly defaultExpanded?: ReadonlySet<string> | undefined;
  /** Called when containers open or close, with the new set of open path keys. */
  readonly onExpandedChange?: ((expanded: ReadonlySet<string>) => void) | undefined;
  /** Controlled search text. */
  readonly query?: string | undefined;
  /**
   * Search text on first render when uncontrolled.
   * @default ""
   */
  readonly defaultQuery?: string | undefined;
  /** Called when the search text changes, with the new text. */
  readonly onQueryChange?: ((query: string) => void) | undefined;
  /** A row was chosen (click or Enter). */
  readonly onSelect?: ((path: JsonPath, value: JsonValue) => void) | undefined;
}
export interface JsonTreeState {
  /** The JSON value shown. */
  readonly value: JsonValue;
  /** Every drawn line, closing brackets included, in document order. */
  readonly lines: readonly JsonLine[];
  /** Open containers as the tree draws them: the expanded set plus the ancestors of search matches. */
  readonly open: ReadonlySet<string>;
  /** The search text. */
  readonly query: string;
  /** Sets the search text. */
  readonly setQuery: (query: string) => void;
  /** What the search found: matches, containers to open, and matches in order. */
  readonly search: JsonSearchResult;
  /** Index of the current match within `search.ordered`. */
  readonly matchIndex: number;
  /** Key of the current match, if any. */
  readonly currentMatch: string | undefined;
  /** Moves the current match by `delta` (wrapping) and scrolls its row into view. */
  readonly stepMatch: (delta: number) => void;
  /** Path key of the row that holds the roving focus. */
  readonly focusKey: string;
  /** Moves the roving focus to the row with this path key. */
  readonly setFocusKey: (key: string) => void;
  /** Opens or closes the container at path key `key`; toggles when `open` is omitted. */
  readonly toggle: (key: string, open?: boolean) => void;
  /** Opens every container. */
  readonly expandAll: () => void;
  /** Closes every container. */
  readonly collapseAll: () => void;
  /** Chooses a line: calls `onSelect` with its path and value. */
  readonly select: (line: JsonLine) => void;
  /** Ref for the tree element, used to move focus between rows. */
  readonly treeRef: RefObject<HTMLDivElement | null>;
  /** Keyboard handler for the tree: arrows, Home/End, Enter and `*`. */
  readonly onTreeKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
/** The JSON tree's behaviour without markup: open containers, search with a current match, roving focus and the WAI-ARIA tree keys. Use it to draw a tree of your own. */
export declare function useJsonTree({ value, defaultExpandDepth, expanded, defaultExpanded, onExpandedChange, query: queryProp, defaultQuery, onQueryChange, onSelect }: UseJsonTreeOptions): JsonTreeState;
//#endregion