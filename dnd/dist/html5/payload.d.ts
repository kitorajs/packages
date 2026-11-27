//#region src/html5/payload.d.ts
/** The data kinds the bridge brings in (D24 files, D26 text, URLs, HTML). */
export declare const NATIVE_KINDS: readonly ["files", "text", "uri-list", "html"];
/** A data kind the HTML5 bridge brings in: one of `NATIVE_KINDS`. */
export type NativeKind = (typeof NATIVE_KINDS)[number];
/** The `DataTransfer.types` entry for each kind; `Files` is the browser's marker for OS files. */
export declare const NATIVE_TYPE_OF: { readonly [K in NativeKind]: string; };
/** Why `filterPayload` refused a file. */
export declare const FILE_REJECT_REASONS: readonly ["mime", "size", "count"];
/** Why `filterPayload` refused a file: one of `FILE_REJECT_REASONS`. */
export type FileRejectReason = (typeof FILE_REJECT_REASONS)[number];
/** One `DataTransferItem` as visible during a drag. `type` is "" when the browser does not know it (Safari often, on dragenter). */
export interface NativeItemInfo {
  readonly kind: "file" | "string";
  readonly type: string;
}
/** What is knowable while a native drag is in flight; targets accept or reject on this (D56). */
export interface NativeDragInfo {
  /** The kinds present, in `NATIVE_KINDS` order. */
  readonly kinds: readonly NativeKind[];
  /** The raw `DataTransfer.types`. */
  readonly types: readonly string[];
  /** The items; may be empty in Safari before the first `dragover` (D140), which is why the bridge refreshes it. */
  readonly items: readonly NativeItemInfo[];
}
/**
 * One dropped file item, captured inside the `drop` event (the item list is
 * emptied once the event returns, but the entry and the handle stay usable).
 * A folder shows up here as a directory `entry` / `handle`, while `files` only
 * has an empty stand-in for it.
 */
export interface NativeFileEntry {
  /** `getAsFile()`: the item's file; for a folder, the browser's empty stand-in or null. */
  readonly file: File | null;
  /** `webkitGetAsEntry()` (every current browser): a file or directory entry to walk; null where unsupported. */
  readonly entry: FileSystemEntry | null;
  /**
   * `getAsFileSystemHandle()` (File System Access API, Chromium), started inside
   * the drop; null where the browser has no such method. Resolves null when the
   * browser refuses (never rejects).
   */
  readonly handle: Promise<FileSystemHandle | null> | null;
}
/** The dropped data, read in the `drop` event. Absent kinds are empty, never undefined. */
export interface NativePayload {
  readonly files: readonly File[];
  /** One per file item, in drop order, folders included (see `NativeFileEntry`); empty when no file was dropped. */
  readonly entries: readonly NativeFileEntry[];
  /** `text/plain`, or null. */
  readonly text: string | null;
  /** `text/uri-list` parsed: comments and blank lines dropped. */
  readonly uris: readonly string[];
  /** `text/html`, or null. The app sanitises it before rendering it. */
  readonly html: string | null;
}
/**
 * One `DataTransferItem` as the bridge reads it. The getters are optional:
 * test fakes leave them out, and `getAsFileSystemHandle` is Chromium only (it
 * is not in TypeScript's DOM lib, so it is declared here structurally).
 */
export interface NativeDataItem {
  readonly kind: string;
  readonly type: string;
  getAsFile?(): File | null;
  webkitGetAsEntry?(): FileSystemEntry | null;
  getAsFileSystemHandle?(): Promise<FileSystemHandle | null>;
}
/** The `DataTransfer` fields the bridge reads; a real `DataTransfer` satisfies it. */
export interface NativeDataSource {
  readonly types: readonly string[];
  readonly items?: ArrayLike<NativeDataItem> | null;
  readonly files?: ArrayLike<File> | null;
  getData(format: string): string;
}
/**
 * What a target takes from a native drag. Every field is optional; an empty
 * filter takes anything the bridge brings in.
 */
export interface NativeFilter {
  /** Kinds the target takes (any of them); default every kind. */
  readonly kinds?: readonly NativeKind[];
  /** File MIME patterns: exact (`application/pdf`) or a family (`image/*`); default any. Only files are checked. */
  readonly mime?: readonly string[];
  /** Per-file size limit in bytes, checked at drop (sizes are hidden during the drag). */
  readonly maxFileSize?: number;
  /** Most files one drop may bring; checked during the drag where the browser shows the count, and at drop. */
  readonly maxFiles?: number;
}
/** A file `filterPayload` refused, and why. */
export interface RejectedFile {
  readonly file: File;
  readonly reason: FileRejectReason;
}
/** `filterPayload`'s answer: what the target takes and what it refused. */
export interface FilteredPayload {
  readonly accepted: NativePayload;
  readonly rejected: readonly RejectedFile[];
}
/** True when `types` names at least one kind the bridge handles. */
export declare function hasNativeKind(types: readonly string[]): boolean;
/** The in-flight view of `dt` (protected mode: types and item MIME types only). */
export declare function infoOf(dt: NativeDataSource): NativeDragInfo;
/** True when two infos describe the same drag (the bridge re-measures only on a change). */
export declare function sameInfo(a: NativeDragInfo, b: NativeDragInfo): boolean;
/** `text/uri-list` (RFC 2483): one URI per line, `#` lines are comments. */
export declare function parseUriList(list: string): string[];
/** The file items' entries and handles; must run inside the `drop` event. */
export declare function readEntries(dt: NativeDataSource): NativeFileEntry[];
/** True when a drop carries at least one folder (by its entry; a handle-only browser does not exist today). */
export declare function hasDirectoryEntry(entries: readonly NativeFileEntry[]): boolean;
/** Reads every kind present; call it inside the `drop` event, the only time the data is readable. */
export declare function readPayload(dt: NativeDataSource): NativePayload;
/** True when `type` matches one of `patterns` (`image/*` matches every `image/…`). Case-insensitive, parameters ignored. */
export declare function mimeMatches(type: string, patterns: readonly string[]): boolean;
/**
 * Whether a target with `filter` takes the drag described by `info`, as far as
 * the drag shows it: at least one wanted kind, and when files are the only
 * wanted kind, at least one file whose MIME type passes. A file whose type the
 * browser hides ("") counts as passing; `filterPayload` decides at drop.
 */
export declare function acceptsInfo(info: NativeDragInfo, filter?: NativeFilter): boolean;
/**
 * The files, text, URLs and HTML a target with `filter` takes from `payload`;
 * refused files carry their reason. `entries` pass through whole when the
 * target takes files (a folder has no MIME type or size to filter on; the app
 * filters what it reads from it), and are empty otherwise.
 */
export declare function filterPayload(payload: NativePayload, filter?: NativeFilter): FilteredPayload;
/**
 * True when a payload holds nothing (a drop that every filter emptied). A
 * folder counts as something (its files are read later); a file entry alone
 * does not, since its file was in `files` and the filter may have refused it.
 */
export declare function isEmptyPayload(payload: NativePayload): boolean;
//#endregion