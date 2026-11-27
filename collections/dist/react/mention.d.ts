import { CollectionItem } from "../core/model.js";
import { MentionMatch } from "../core/mention.js";
import "../core/index.js";
import { ItemLoader, LoadStatus } from "./async.js";
import { ChangeEvent, KeyboardEvent, SyntheticEvent } from "react";
//#region src/react/mention.d.ts
/** One trigger character and where its items come from. */
export interface MentionTrigger<T extends CollectionItem<T>> {
  /** What starts a mention: `@`, `#`, `:`… */
  readonly char: string;
  /** The items to rank against the query. */
  readonly items?: readonly T[];
  /** Fetches items for the query instead (the answer is shown as the loader orders it, no ranking on top). */
  readonly loadItems?: ItemLoader<T>;
  /** The text inserted for a picked item; default the trigger and the label (`@Ada`). */
  readonly insert?: (item: T) => string;
  /** Names the popup's listbox ("People", "Channels"). */
  readonly label?: string;
}
/** Options for `useMention`. */
export interface UseMentionOptions<T extends CollectionItem<T>> {
  /** The trigger characters and their items. */
  readonly triggers: readonly MentionTrigger<T>[];
  /** Controlled text; leave undefined to let the field keep its own, seeded by `defaultValue`. */
  readonly value?: string;
  /** Starting text when uncontrolled. */
  readonly defaultValue?: string;
  /** Called when the text changes, with the new text. */
  readonly onChange?: (text: string) => void;
  /** Called when an item was inserted, with the item and its trigger character. */
  readonly onMention?: (item: T, trigger: string) => void;
  /** Most options shown at once. @default 8 */
  readonly limit?: number;
  /** Wait after the last keystroke before an async load, ms (the async loader's default when unset). */
  readonly debounceMs?: number;
  /** Called with the next caret position after an insert; the field moves its selection there. */
  readonly onCaret?: (caret: number) => void;
}
/** The textarea props the hook owns (spread them; your own handlers run through the ones the hook wraps). */
export interface MentionFieldProps {
  /** The field's text. */
  readonly value: string;
  /** Updates the text and the mention being typed. */
  readonly onChange: (event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
  /** Moves through the options, inserts, or closes the popup; your own `onKeyDown` runs first. */
  readonly onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
  /** Follows the caret to find the mention being typed. */
  readonly onSelect: (event: SyntheticEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
  /** Closes the popup when the field loses focus. */
  readonly onBlur: () => void;
  /** Tells assistive tech the popup lists suggestions. */
  readonly "aria-autocomplete": "list";
  /** The popup listbox's id while it is open. */
  readonly "aria-controls": string | undefined;
  /** The active option's id while the popup is open. */
  readonly "aria-activedescendant": string | undefined;
}
/** What `useMention` returns: the text, the mention being typed, its options and the field's props. */
export interface MentionApi<T extends CollectionItem<T>> {
  readonly text: string;
  /** The mention being typed, or null. */
  readonly match: MentionMatch | null;
  readonly trigger: MentionTrigger<T> | null;
  /** Whether the popup is showing. */
  readonly open: boolean;
  readonly options: readonly T[];
  readonly status: LoadStatus;
  readonly error: string | null;
  readonly retry: () => void;
  readonly active: number;
  readonly setActive: (index: number) => void;
  readonly listId: string;
  readonly optionId: (index: number) => string;
  /** Inserts `item` in place of the mention being typed. */
  readonly pick: (item: T) => void;
  readonly close: () => void;
  readonly fieldProps: MentionFieldProps;
}
/** Default number of options the popup lists. */
export declare const DEFAULT_MENTION_LIMIT = 8;
/** See the file header. */
export declare function useMention<T extends CollectionItem<T>>({ triggers, value, defaultValue, onChange, onMention, limit, debounceMs, onCaret }: UseMentionOptions<T>): MentionApi<T>;
//#endregion