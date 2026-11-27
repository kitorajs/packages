import { FileKind } from "./validate.js";
//#region src/core/media.d.ts
/** One stored file. */
export interface MediaItem {
  readonly id: string;
  readonly name: string;
  readonly kind: FileKind;
  readonly size: number;
  /** `null` = the library root. */
  readonly folderId: string | null;
  /** Epoch ms. */
  readonly createdAt: number;
  /** Full-size URL (viewer, download). */
  readonly url?: string;
  /** Small preview URL for grid tiles. */
  readonly thumbUrl?: string;
  readonly width?: number;
  readonly height?: number;
  /** Seconds, for audio and video. */
  readonly duration?: number;
}
/** A folder; `parentId` nests it. */
export interface MediaFolder {
  readonly id: string;
  readonly name: string;
  readonly parentId: string | null;
}
/** Columns the library sorts by. */
export declare const MEDIA_SORT_KEYS: readonly ["name", "createdAt", "size", "kind"];
/** One of {@link MEDIA_SORT_KEYS}. */
export type MediaSortKey = (typeof MEDIA_SORT_KEYS)[number];
/** Sort order: ascending or descending. */
export type SortDirection = "asc" | "desc";
/** What the library is showing. */
export interface MediaQuery {
  /** `null` = root; `undefined` = every folder (a search across the library). */
  readonly folderId?: string | null;
  readonly search?: string;
  /** Empty or missing = every kind. */
  readonly kinds?: readonly FileKind[];
  readonly sort?: {
    readonly key: MediaSortKey;
    readonly direction: SortDirection;
  };
}
/** Filters and sorts. A search ignores the folder (it looks across the library), like Finder and Drive. */
export declare function queryMedia(items: readonly MediaItem[], query: MediaQuery): readonly MediaItem[];
/** One page of rows plus the numbers a pager shows ("1–24 of 120"). */
export interface Page<T> {
  readonly rows: readonly T[];
  readonly page: number;
  readonly pageCount: number;
  /** 1-based index of the first row shown; 0 when empty. */
  readonly from: number;
  readonly to: number;
  readonly total: number;
}
/** Slices `rows` to `page` (1-based, clamped into range). */
export declare function paginate<T>(rows: readonly T[], page: number, pageSize: number): Page<T>;
/** A pager slot: a page number or a gap. */
export type PagerSlot = number | "gap";
/** Page numbers to show around `current`, always with first and last, gaps as `"gap"`: 1 … 4 5 6 … 20. */
export declare function pagerSlots(current: number, pageCount: number, siblings?: number): readonly PagerSlot[];
/** Selection plus the anchor a Shift-click extends from. */
export interface Selection {
  readonly ids: ReadonlySet<string>;
  readonly anchor: string | undefined;
}
/** A selection with nothing selected and no anchor; the starting value. */
export declare const EMPTY_SELECTION: Selection;
/**
 * File-manager selection: a plain click selects one, Mod toggles one, Shift
 * selects the range from the anchor over `order` (the visible rows), and
 * Shift+Mod adds that range to what was selected.
 */
export declare function select(selection: Selection, id: string, order: readonly string[], modifiers?: {
  readonly toggle?: boolean;
  readonly range?: boolean;
}): Selection;
/** The folder chain from the root to `id`, for breadcrumbs. Cycles are cut. */
export declare function folderPath(folders: readonly MediaFolder[], id: string | null): readonly MediaFolder[];
/** Folders directly inside `parentId`, by name. */
export declare function childFolders(folders: readonly MediaFolder[], parentId: string | null): readonly MediaFolder[];
/** Every folder id inside `id` (deep), plus `id` itself, for "delete folder" and item counts. */
export declare function folderSubtree(folders: readonly MediaFolder[], id: string): ReadonlySet<string>;
//#endregion