import { CollectionItem } from "./model.js";
//#region src/core/file-tree.d.ts
/** What a file tree node is: a folder (may hold children) or a file. */
export declare const FILE_NODE_KINDS: readonly ["folder", "file"];
/** What a file tree node is: `folder` or `file`. */
export type FileNodeKind = (typeof FILE_NODE_KINDS)[number];
/** The fields a file tree reads on top of the collection item (`id`, `label`, `children`, …). */
export interface FileNodeFields {
  /** A folder or a file; decides the icon, the sort and what a drop or `foldersOnly` allows. */
  readonly kind: FileNodeKind;
  /** The node's location, segments joined by the separator ("src/ui/button.tsx"). */
  readonly path: string;
  /** A file's size in bytes, shown in the row's hint. */
  readonly size?: number;
  /** A file's media type ("image/png"); with the name it picks the icon. */
  readonly mimeType?: string;
  /** When the file last changed, as a timestamp in milliseconds, shown in the row's hint. */
  readonly modified?: number;
}
/** A file tree node in the core: a collection item with the file fields. */
export interface FileTreeItem<Self> extends CollectionItem<Self>, FileNodeFields {}
/** The plain node `treeFromPaths` builds. */
export interface PathNode extends FileTreeItem<PathNode> {}
/** One entry of `treeFromPaths`: a path, or a path with the file's details. */
export type PathEntry = string | {
  readonly path: string;
  readonly size?: number;
  readonly mimeType?: string;
  readonly modified?: number;
};
/** The default path separator. */
export declare const DEFAULT_PATH_SEPARATOR = "/";
/** How a file tree orders siblings: folders first then natural order, as given, or a comparator. */
export type FileTreeSort<T> = "folders-first" | "none" | ((a: T, b: T) => number);
/**
 * A tree of folders and files from a list of paths. Shared prefixes become one folder; a path
 * ending in the separator is an (empty) folder; a repeated path appears once. Ids are the paths.
 * Siblings stay in the order they first appear; sort them with `sortFileNodes`.
 */
export declare function treeFromPaths(entries: readonly PathEntry[], separator?: string): PathNode[];
/** Compares two nodes folders first, then by name in natural order. */
export declare function compareFileNodes<T extends {
  readonly kind: FileNodeKind;
  readonly label: string;
}>(a: T, b: T): number;
/** The tree with every level sorted: folders first then natural order (the default), as given (`none`), or by a comparator. */
export declare function sortFileNodes<T extends FileTreeItem<T>>(items: readonly T[], sort?: FileTreeSort<T>): T[];
/** A file name's extension without the dot ("pdf" for "report.pdf", "gz" for "a.tar.gz"); "" for none or a dot file (".gitignore"). */
export declare function extensionOf(name: string): string;
/** A file name without its extension ("report" for "report.pdf", ".gitignore" for ".gitignore"). */
export declare function stemOf(name: string): string;
/** The node `id`'s path from the root, its ancestors' labels and its own joined by the separator; null when it is not in the tree. */
export declare function pathOf<T extends CollectionItem<T>>(items: readonly T[], id: string, separator?: string): string | null;
/** A path with its last segment replaced by `name` ("src/a.ts" renamed to "b.ts" is "src/b.ts"). */
export declare function renamePath(path: string, name: string, separator?: string): string;
/** A path moved under the folder at `parentPath` (null or "" for the root): the parent path plus the last segment. */
export declare function movePath(path: string, parentPath: string | null, separator?: string): string;
/** The tree with every node's `path` re-derived from the labels (after a move or a rename); ids are kept, and a node whose path and children did not change is the same object. */
export declare function withPaths<T extends FileTreeItem<T>>(items: readonly T[], separator?: string, parentPath?: string): T[];
/** The tree with node `id` renamed to `name`, its path and every path under it updated; ids are kept. */
export declare function renameFileNode<T extends FileTreeItem<T>>(items: readonly T[], id: string, name: string, separator?: string): T[];
/** The children of the folder `parentId` (the root items for null); undefined when there is no such node. */
export declare function childrenOf<T extends CollectionItem<T>>(items: readonly T[], parentId: string | null): readonly T[] | undefined;
/** Options for `siblingNameTaken`. */
export interface SiblingNameOptions {
  /** A node to leave out of the comparison: the one being renamed. */
  readonly exceptId?: string;
  /**
   * Whether "Report.pdf" and "report.pdf" are different names (true on Linux file systems, false on macOS and Windows).
   * @default false
   */
  readonly caseSensitive?: boolean;
}
/** Whether another child of `parentId` (the root for null) already has the name `name`. */
export declare function siblingNameTaken<T extends CollectionItem<T>>(items: readonly T[], parentId: string | null, name: string, { exceptId, caseSensitive }?: SiblingNameOptions): boolean;
/** The id of the folder holding node `id` (null at the root); undefined when the node is not in the tree. */
export declare function parentIdOf<T extends CollectionItem<T>>(items: readonly T[], id: string, parent?: string | null): string | null | undefined;
//#endregion