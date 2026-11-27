import { CollectionItem, CollectionNode } from "./model.js";
//#region src/core/free-text.d.ts
/** What a free-text combobox stores for some typed text: an item's id with the item, the text itself, or nothing. */
export interface FreeTextValue<T> {
  readonly value: string | null;
  /** The item the text named, null when the value is the text itself. */
  readonly item: T | null;
}
/** The value typed `text` stores; see the file header. Disabled items still match: the text names them, picking is not involved. */
export declare function freeTextValue<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[], text: string): FreeTextValue<T>;
/** The text a free-text combobox shows for a stored value: the label of the item with that id, else the value itself. */
export declare function freeTextLabel<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[], value: string | null, known?: T | null): string;
//#endregion