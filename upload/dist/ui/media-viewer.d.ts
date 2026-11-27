import { MediaItem } from "../core/media.js";
//#region src/ui/media-viewer.d.ts
/** Renders the right viewer for `item.kind`; kinds with no viewer get a download panel. */
export declare function MediaViewer({ item, className }: {
  /** The library item to show. */
  readonly item: MediaItem;
  /** Extra classes for the viewer. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Props for {@link MediaPreviewDialog}. */
export interface MediaPreviewDialogProps {
  /** The item shown; `undefined` closes the dialog. */
  readonly item: MediaItem | undefined;
  /** The sequence previous / next walk; the default is just the item. @default item ? [item] : [] */
  readonly items?: readonly MediaItem[];
  /** Called when previous / next moves to another item, with it, or with `undefined` when the dialog closes. */
  readonly onItemChange: (item: MediaItem | undefined) => void;
}
/**
 * A large preview dialog with details and previous / next (buttons, or `[` and `]`). It opens through
 * the overlay kit's managed `Modal`, so it stacks, traps focus and closes innermost-first with every
 * other overlay on the page. The last item is kept while the dialog animates out.
 */
export declare function MediaPreviewDialog({ item, items, onItemChange }: MediaPreviewDialogProps): import("react/jsx-runtime").JSX.Element;
//#endregion