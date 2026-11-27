//#region src/dom/data-transfer.d.ts
/** One dropped item already taken out of the drop event: dnd's `NativeFileEntry` satisfies it. */
export interface DroppedEntry {
  readonly file: File | null;
  readonly entry: FileSystemEntry | null;
}
/**
 * The files behind dropped items, folders walked recursively, in drop order.
 * Safe to call after the drop event: entries stay readable once taken. An item
 * without an entry contributes its file.
 */
export declare function filesFromEntries(entries: readonly DroppedEntry[]): Promise<File[]>;
/** Files in a drop, folders expanded when the browser exposes entries. */
export declare function filesFromDataTransfer(data: DataTransfer, folders?: boolean): Promise<File[]>;
/** Clipboard files; a pasted screenshot arrives as `image.png`, renamed with a timestamp so several do not collide. */
export declare function filesFromClipboard(data: DataTransfer): File[];
/** What a drag in progress looks like to a zone: `reject` = it carries a type the zone will refuse. */
export type DragVerdict = "accept" | "reject";
/** One dragged item as the browser shows it mid-drag; a `DataTransferItem` and dnd's `NativeItemInfo` both satisfy it. */
export interface DraggedItem {
  readonly kind: string;
  readonly type: string;
}
/**
 * The verdict for a drag over a zone with `accept` rules. During a drag only
 * MIME types are visible, never names, so only MIME tokens can refuse early;
 * a rule list with an extension token accepts and validates on drop instead.
 */
export declare function dragVerdict(items: Iterable<DraggedItem>, accept: string | undefined, multiple: boolean): DragVerdict;
/**
 * The files of a drop that carries a folder, expanded, or null when it carries
 * none. Call it inside the `drop` event: the entries are taken synchronously
 * (a DataTransfer is emptied once the handler returns) and read afterwards.
 */
export declare function expandDroppedFolders(data: DataTransfer): Promise<File[]> | null;
/** True for a target that takes its own paste (inputs, textareas, contenteditable), which a page-wide paste must leave alone. */
export declare function isTextEntryTarget(target: EventTarget | null): boolean;
//#endregion