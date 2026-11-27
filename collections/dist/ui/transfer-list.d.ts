import { ItemMatcher } from "../core/filter.js";
import "../core/index.js";
import { DisplayItem, Entry, ItemState } from "./parts.js";
import { TransferListMessages } from "./transfer-list-messages.js";
import { ReactNode } from "react";
//#region src/ui/transfer-list.d.ts
/** The two sides: `source` (available, inline-start) and `target` (chosen, inline-end). */
export declare const TRANSFER_SIDES: readonly ["source", "target"];
/** Which side of a `TransferList`: `source` or `target`. */
export type TransferSide = (typeof TRANSFER_SIDES)[number];
/** A side switches to the virtual window past this many items (when `virtual` is `"auto"`). */
export declare const TRANSFER_VIRTUAL_THRESHOLD = 100;
/** The parts a `classNames` map can style. */
export interface TransferListClassNames {
  /** Class names for the outer row that holds both sides and the buttons. */
  readonly root?: string;
  /** Each side's box (header, search, list). */
  readonly panel?: string;
  /** Class names for each side's header (title, select-all and counts). */
  readonly header?: string;
  /** Class names for each side's search box row. */
  readonly search?: string;
  /** Class names for each side's list. */
  readonly list?: string;
  /** The column of move buttons. */
  readonly actions?: string;
}
export interface TransferListProps<T extends DisplayItem<T>> {
  /** Every item, flat, in the order the available side lists them. */
  readonly items: readonly T[];
  /** Controlled chosen ids (the target side, in its order); leave undefined to let the list keep its own, seeded by `defaultValue`. */
  readonly value?: readonly string[];
  /** Chosen ids at the start when uncontrolled. @default [] */
  readonly defaultValue?: readonly string[];
  /** Called when items move between the sides, with the chosen ids in order. */
  readonly onChange?: (ids: string[]) => void;
  /** Whether each side has a search box. @default false */
  readonly searchable?: boolean;
  /** How the search matches an item; the default wants every token in the label or keywords. @default `defaultMatch` */
  readonly match?: ItemMatcher<T>;
  /** Height of each list in px. Default 10 rows. */
  readonly height?: number;
  /** Whether to mount only the visible rows: always, never, or past `TRANSFER_VIRTUAL_THRESHOLD` items (`"auto"`). @default "auto" */
  readonly virtual?: boolean | "auto";
  /** Whether the whole control is read-only. @default false */
  readonly disabled?: boolean;
  /** Posts the chosen ids with a surrounding `<form>`, one entry per id in the chosen list's order; inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a control outside the `<form>` element). */
  readonly form?: string;
  /** Whether a surrounding `<form>` refuses to submit while nothing is chosen; focus moves to the lists. */
  readonly required?: boolean;
  /** The id of the control's group (a Field's label names it). */
  readonly id?: string;
  /** Draws an item's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** Single-key overrides of the `collections-transfer` catalog (an `I18nProvider` translates the rest). */
  readonly messages?: Partial<TransferListMessages>;
  /** Class names for the outer row, after `classNames.root`. */
  readonly className?: string;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: TransferListClassNames;
}
/** See the file header. */
export declare function TransferList<T extends DisplayItem<T> = Entry>(props: TransferListProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion