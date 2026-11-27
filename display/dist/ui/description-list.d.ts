import { ReactNode } from "react";
//#region src/ui/description-list.d.ts
/** One row of a `DescriptionList`: a term, its value, and optional copy, monospace, hint and width. */
export interface DescriptionItem {
  /** Stable key; default the term when it is a string. */
  readonly id?: string;
  /** The label of the row. */
  readonly term: ReactNode;
  /** The value shown for the term; the list's `empty` stands in for `null` or `undefined`. */
  readonly value: ReactNode;
  /** Copy button on hover; the string copied (the value may be a rich node). */
  readonly copy?: string;
  /** Render the value in monospace (ids, hashes, paths). */
  readonly mono?: boolean;
  /** A short explanation under the term (`inline`) or after it. */
  readonly hint?: string;
  /** Span all columns in `grid` layout. */
  readonly wide?: boolean;
}
/** The description list layouts: `inline` (term left, value right), `stacked` (term over value) and `grid` (columns of stacked pairs). */
export declare const DESCRIPTION_LAYOUTS: readonly ["inline", "stacked", "grid"];
/** A description list layout: one of `DESCRIPTION_LAYOUTS`. */
export type DescriptionLayout = (typeof DESCRIPTION_LAYOUTS)[number];
declare const GRID_COLS: {
  readonly 2: "sm:grid-cols-2";
  readonly 3: "sm:grid-cols-3";
  readonly 4: "sm:grid-cols-2 lg:grid-cols-4";
};
/** How many columns a `grid` description list may have: 2, 3 or 4. */
export type DescriptionColumns = keyof typeof GRID_COLS;
/** A class per part of the `DescriptionList` preset, merged after the part's own classes. */
export interface DescriptionListClassNames {
  /** Class for the `<dl>`. */
  readonly root?: string;
  /** Class for each row. */
  readonly item?: string;
  /** Class for each term. */
  readonly term?: string;
  /** Class for each value. */
  readonly value?: string;
}
export interface DescriptionListRootProps {
  /** The rows: `DescriptionList.Item`s. */
  readonly children: ReactNode;
  /**
   * How terms and values are laid out.
   * @default "inline"
   */
  readonly layout?: DescriptionLayout;
  /**
   * Columns for `grid`.
   * @default 3
   */
  readonly columns?: DescriptionColumns;
  /**
   * Width of the term column in `inline` layout (CSS length).
   * @default "9rem"
   */
  readonly termWidth?: string;
  /**
   * Whether rows are divided by lines (`inline`, `stacked`).
   * @default true
   */
  readonly divided?: boolean;
  /** Class for the `<dl>`. */
  readonly className?: string;
}
declare function DescriptionListRoot({ children, layout, columns, termWidth, divided, className }: DescriptionListRootProps): import("react/jsx-runtime").JSX.Element;
/** One term–value row; `wide` spans every column in `grid`. */
declare function DescriptionListItem({ children, wide, className }: {
  readonly children: ReactNode;
  readonly wide?: boolean | undefined;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
declare function DescriptionListTerm({ children, hint, className }: {
  readonly children: ReactNode;
  readonly hint?: string | undefined;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
export interface DescriptionListDetailsProps {
  /** The value. */
  readonly children: ReactNode;
  /**
   * Whether the value renders in monospace (ids, hashes, paths).
   * @default false
   */
  readonly mono?: boolean | undefined;
  /** A copy button on hover that copies this string. */
  readonly copy?: string | undefined;
  /**
   * Accessible name of the copy button.
   * @default "Copy value"
   */
  readonly copyLabel?: string | undefined;
  /** Class for the `<dd>`. */
  readonly className?: string | undefined;
}
declare function DescriptionListDetails({ children, mono, copy, copyLabel, className }: DescriptionListDetailsProps): import("react/jsx-runtime").JSX.Element;
export interface DescriptionListProps extends Omit<DescriptionListRootProps, "children"> {
  /** The rows to show. */
  readonly items: readonly DescriptionItem[];
  /**
   * Shown for a null or undefined value.
   * @default "—"
   */
  readonly empty?: ReactNode;
  /** A class per part: root, item, term, value. */
  readonly classNames?: DescriptionListClassNames;
}
/** The preset: Root › Item (Term, Details) per entry. Built only from the public parts. */
declare function DescriptionListPreset({ items, empty, className, classNames, ...root }: DescriptionListProps): import("react/jsx-runtime").JSX.Element;
/** A key–value list (`<dl>`) in an inline, stacked or grid layout, with copyable, monospace or hinted rows. Compose your own from `DescriptionList.Root`, `Item`, `Term` and `Details`. */
export declare const DescriptionList: typeof DescriptionListPreset & {
  Root: typeof DescriptionListRoot;
  Item: typeof DescriptionListItem;
  Term: typeof DescriptionListTerm;
  Details: typeof DescriptionListDetails;
};
//#endregion
export {};