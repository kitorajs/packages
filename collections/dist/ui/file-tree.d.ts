import { FileNodeFields, FileTreeSort, PathEntry } from "../core/file-tree.js";
import "../core/index.js";
import { DisplayItem } from "./parts.js";
import { TreeViewRootProps } from "./tree-view.js";
import { ReactNode } from "react";
//#region src/ui/file-tree.d.ts
/** A file tree node: a display item (`id`, `label`, `children`, `icon`, `hint`, …) that is a folder or a file at a path. */
export interface FileNode extends DisplayItem<FileNode>, FileNodeFields {}
/** A host's own file node type: a display item with the file fields, F-bounded so `children` keeps the host's type. */
export type FileTreeNode<T> = DisplayItem<T> & FileNodeFields;
/** What `renderIcon` is told about the row it draws an icon for. */
export interface FileTreeIconState {
  /** Whether the folder is open. */
  readonly expanded: boolean;
  /** Whether the row is selected. */
  readonly selected: boolean;
}
interface FileTreeOwnProps<T extends FileTreeNode<T>> {
  /** The path separator `paths` are split on and paths are joined with. @default "/" */
  readonly separator?: string;
  /** How siblings are ordered: folders first then natural order (`Intl.Collator`, numeric), as given, or a comparator. @default "folders-first" */
  readonly sort?: FileTreeSort<T>;
  /** Enter or a double-click on a file (TreeView's `onAction`, for files only). */
  readonly onOpenFile?: (node: T) => void;
  /** Show the folders only, for a "choose a folder" picker. */
  readonly foldersOnly?: boolean;
  /** Draws a row's icon instead of the folder or file-kind icon. */
  readonly renderIcon?: (node: T, state: FileTreeIconState) => ReactNode;
  /** The row's hint; default the node's own `hint`, else its size and date (`formatBytes`, a medium date). Return undefined for none. */
  readonly formatHint?: (node: T) => string | undefined;
  /**
   * Whether "Report.pdf" and "report.pdf" are different names when renaming (true on Linux file systems, false on macOS and Windows).
   * @default false
   */
  readonly caseSensitiveNames?: boolean;
}
/** `FileTree` with `items`: your nodes, of your own type. */
export interface FileTreeItemsProps<T extends FileTreeNode<T> = FileNode> extends Omit<TreeViewRootProps<T>, "children" | "onAction" | "items">, FileTreeOwnProps<T> {
  /** The root folders and files. */
  readonly items: readonly T[];
  /** Not with `items`: give one or the other. */
  readonly paths?: undefined;
}
/** `FileTree` with `paths`: a list of paths built into folders and files with `treeFromPaths` (ids are the paths). */
export interface FileTreePathsProps extends Omit<TreeViewRootProps<FileNode>, "children" | "onAction" | "items">, FileTreeOwnProps<FileNode> {
  /** The paths ("src/ui/button.tsx"; a trailing separator is an empty folder), or entries with a size, type and date. */
  readonly paths: readonly PathEntry[];
  /** Not with `paths`: give one or the other. */
  readonly items?: undefined;
}
/** Either form of the `FileTree` props. */
export type FileTreeProps<T extends FileTreeNode<T> = FileNode> = FileTreeItemsProps<T> | FileTreePathsProps;
/** The folder icon (open or closed) or the upload kit's file-kind icon, at row size. */
export declare function FileNodeIcon({ node, expanded }: {
  /** The node to draw the icon of. */
  readonly node: FileNodeFields & {
    readonly label: string;
  };
  /** Whether the folder is open (ignored for a file). */
  readonly expanded: boolean;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A tree of folders and files on `TreeView`: from `items` or a list of `paths`, sorted folders
 * first in natural order, with folder and file-kind icons, the size and date as the hint, Enter or
 * a double-click opening a file (`onOpenFile`), and `foldersOnly` for a folder picker. Every
 * TreeView prop (selection, `expanded`, `checkboxes`, `loadChildren`, `filter`, `virtual`, …)
 * works unchanged. Give it an `aria-label`.
 */
export declare function FileTree(props: FileTreePathsProps): ReactNode;
export declare function FileTree<T extends FileTreeNode<T> = FileNode>(props: FileTreeItemsProps<T>): ReactNode;
//#endregion
export {};