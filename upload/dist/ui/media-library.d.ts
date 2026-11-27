import { MediaFolder, MediaItem, Selection } from "../core/media.js";
import { ReactNode } from "react";
//#region src/ui/media-library.d.ts
/** Every layout the library offers, in toggle order. */
export declare const MEDIA_VIEWS: readonly ["grid", "list"];
/** How the library lays items out. */
export type MediaView = (typeof MEDIA_VIEWS)[number];
/** Class names for the library's main regions. */
export interface MediaLibraryClassNames {
  readonly root?: string;
  /** The folder tree column. */
  readonly folders?: string;
  /** The toolbar and the bulk bar. */
  readonly toolbar?: string;
  /** The grid or list of files. */
  readonly items?: string;
}
/** Props for {@link MediaLibrary}. */
export interface MediaLibraryProps {
  /** Every file in the library, across all folders. */
  readonly items: readonly MediaItem[];
  /** The folder tree, as a flat list linked by `parentId`. @default [] */
  readonly folders?: readonly MediaFolder[];
  /** Files dropped or picked, with the folder that was open. Without it there is no Upload button. */
  readonly onUpload?: (files: readonly File[], folderId: string | null) => void;
  /** Called when the user confirms deleting the selection, with its ids. Without it there is no Delete action. */
  readonly onDelete?: (ids: readonly string[]) => void;
  /** Called when the selection is moved to a folder, with its ids and the folder (`null` = root). Without it there is no Move action. */
  readonly onMove?: (ids: readonly string[], folderId: string | null) => void;
  /** Called when a new folder is named, with the name and the open folder as its parent. Without it there is no New folder button. */
  readonly onCreateFolder?: (name: string, parentId: string | null) => void;
  /** Picker mode: shows an Insert button for the selection. */
  readonly onPick?: (items: readonly MediaItem[]) => void;
  /** Restricts uploads (the `accept` grammar). */
  readonly accept?: string;
  /** Rendered under the toolbar, e.g. an upload queue. */
  readonly uploads?: ReactNode;
  /** Controlled layout; omit for uncontrolled (`defaultView`). */
  readonly view?: MediaView;
  /** Starting layout when uncontrolled. @default "grid" */
  readonly defaultView?: MediaView;
  /** Called when the layout toggle changes, with the new view. */
  readonly onViewChange?: (view: MediaView) => void;
  /** Controlled open folder (`null` = root); omit for uncontrolled (`defaultFolderId`). */
  readonly folderId?: string | null;
  /** Starting open folder when uncontrolled (`null` = root). @default null */
  readonly defaultFolderId?: string | null;
  /** Called when another folder opens, with its id (`null` = root). */
  readonly onFolderChange?: (folderId: string | null) => void;
  /** Controlled selection; omit for uncontrolled (`defaultSelection`). A new view (folder, search, filter, page) clears it. */
  readonly selection?: Selection;
  /** Starting selection when uncontrolled; nothing is selected by default. */
  readonly defaultSelection?: Selection;
  /** Called when the selection changes, with the new selection. */
  readonly onSelectionChange?: (selection: Selection) => void;
  /** Starting rows per page (the pager offers 12, 24, 48 and 96). @default 24 */
  readonly defaultPageSize?: number;
  /** Root class (alias of `classNames.root`). */
  readonly className?: string;
  /** Extra classes for the root, folder column, toolbar and items. @default {} */
  readonly classNames?: MediaLibraryClassNames;
  /** Name of the root folder in the tree and breadcrumbs. @default "Library" */
  readonly rootLabel?: string;
}
/** A file manager for the host's media. */
export declare function MediaLibrary(props: MediaLibraryProps): import("react/jsx-runtime").JSX.Element;
//#endregion