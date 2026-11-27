import { MentionTrigger } from "../react/mention.js";
import "../react/index.js";
import { DisplayItem, Entry, ItemState } from "./parts.js";
import { MentionMessages } from "./mention-messages.js";
import { CSSProperties, ReactNode } from "react";
//#region src/ui/mention.d.ts
/** The parts a `classNames` map can style. */
export interface MentionClassNames {
  /** Class names for the text field. */
  readonly field?: string;
  /** Class names for the suggestion popup. */
  readonly popup?: string;
  /** Class names for each suggestion row. */
  readonly option?: string;
}
export interface MentionProps<T extends DisplayItem<T>> {
  /** The trigger characters and their items (or async loaders). */
  readonly triggers: readonly MentionTrigger<T>[];
  /** Controlled text; leave undefined to let the field keep its own, seeded by `defaultValue`. */
  readonly value?: string;
  /** Starting text when uncontrolled. */
  readonly defaultValue?: string;
  /** Called when the text changes, with the new text. */
  readonly onChange?: (text: string) => void;
  /** Called when an item was inserted, with the item and its trigger character. */
  readonly onMention?: (item: T, trigger: string) => void;
  /** Whether to draw a one-line `<input>` instead of a `<textarea>`. @default false */
  readonly singleLine?: boolean;
  /** Textarea rows. @default 3 */
  readonly rows?: number;
  /** Text shown while the field is empty. */
  readonly placeholder?: string;
  /** Whether the field is disabled. */
  readonly disabled?: boolean;
  /** Whether the text can be read but not edited. */
  readonly readOnly?: boolean;
  /** The field's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /** Name the text posts under in a surrounding `<form>`. */
  readonly name?: string;
  /** Accessible name of the field when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the field. */
  readonly "aria-labelledby"?: string;
  /** Ids of the help or error text for the field. */
  readonly "aria-describedby"?: string;
  /** Most suggestions shown at once. @default 8 */
  readonly limit?: number;
  /** Max height of the popup list in px. @default 240 */
  readonly popupHeight?: number;
  /** Async wait after the last keystroke, ms. */
  readonly debounceMs?: number;
  /** Draws a suggestion's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** Single-key overrides of the `collections-mention` catalog (an `I18nProvider` translates the rest). */
  readonly messages?: Partial<MentionMessages>;
  /** Class names for the text field, after `classNames.field`. */
  readonly className?: string;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: MentionClassNames;
  /** Inline style for the text field. */
  readonly style?: CSSProperties;
}
/** See the file header. */
export declare function Mention<T extends DisplayItem<T> = Entry>({ triggers, value, defaultValue, onChange, onMention, singleLine, rows, placeholder, disabled, readOnly, id, name, limit, popupHeight, debounceMs, renderItem, messages: localMessages, className, classNames, style, ...aria }: MentionProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion