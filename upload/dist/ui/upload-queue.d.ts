import { UploadFormatters } from "../core/format.js";
import { QueueSummary, UploadItem } from "../core/queue.js";
import { UploadQueueState } from "../react/use-upload-queue.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/upload-queue.d.ts
/**
 * Thin progress bar; `tone` colours it by status. It draws on the design language's `progress` slot, as ui's `Progress`
 * does: the track's height, corner and colour, and the `primary` fill's colour and sheen read `--dk-progress-*` with
 * Kitora's values (4px, fully rounded, muted, primary) as fallbacks; the `success`, `error` and `muted` fills keep their
 * colours.
 */
export declare function ProgressBar({ value, tone, className, label }: {
  /** Progress from 0 to 100; values outside are clamped. */
  readonly value: number;
  /** Fill colour by status. @default "primary" */
  readonly tone?: "primary" | "success" | "error" | "muted";
  /** Extra classes for the track. */
  readonly className?: string;
  /** Accessible name of the progress bar. */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Props for {@link UploadQueueRow}. */
export interface UploadQueueRowProps<F extends Blob> {
  /** The queued file and its status, progress and error. */
  readonly item: UploadItem<F>;
  /** Called when the row's Cancel button is pressed, with the item's id. */
  readonly onCancel?: (id: string) => void;
  /** Called when the row's Retry button is pressed, with the item's id. */
  readonly onRetry?: (id: string) => void;
  /** Called when the row's Remove button is pressed, with the item's id. */
  readonly onRemove?: (id: string) => void;
  /** Extra classes for the row. */
  readonly className?: string;
}
/** One file in the queue. */
export declare function UploadQueueRow<F extends Blob>({ item, onCancel, onRetry, onRemove, className }: UploadQueueRowProps<F>): import("react/jsx-runtime").JSX.Element;
/** The header line: "3 of 8 uploaded · 42% · 1.2 MB/s · 0:12 left". */
export declare function queueHeadline(summary: QueueSummary, format?: UploadFormatters): string;
/** What every UploadQueue part reads from {@link UploadQueueRoot}. The queue is held as `Blob` items: parts only read names, sizes and status. */
export interface UploadQueueContextValue {
  readonly queue: UploadQueueState<Blob>;
  readonly title: string;
}
/** The nearest {@link UploadQueueRoot}'s queue; throws outside one. */
export declare function useUploadQueueContext(): UploadQueueContextValue;
/** Props for {@link UploadQueueRoot}. */
export interface UploadQueueRootProps<F extends Blob> {
  /** The queue to show, from `useUploadQueue`. */
  readonly queue: UploadQueueState<F>;
  /** The section's accessible name and the default Title. @default "Uploads" */
  readonly title?: string;
  /** Extra classes for the section. */
  readonly className?: string;
  /** The queue parts: usually `UploadQueueView.Header` and `UploadQueueView.Items`. */
  readonly children: ReactNode;
}
/** Shares a queue with the parts inside, as a labelled section. */
export declare function UploadQueueRoot<F extends Blob>({ queue, title, className, children }: UploadQueueRootProps<F>): import("react/jsx-runtime").JSX.Element;
/** The queue title (the root's `title` unless `children` is given). */
export declare function UploadQueueTitle({ className, children }: {
  /** Extra classes for the heading. */
  readonly className?: string;
  /** Replaces the root's `title` as the heading text. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The live summary line ({@link queueHeadline}); `format` overrides the text. */
export declare function UploadQueueSummary({ className, format }: {
  /** Extra classes for the line. */
  readonly className?: string;
  /** Builds the line's text from the queue summary, in place of the default headline. */
  readonly format?: (summary: QueueSummary) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Bulk actions, each shown only when it applies: Retry failed, Cancel all, Clear finished. */
export declare function UploadQueueActions({ className }: {
  /** Extra classes for the button group. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The overall bar, while anything is running. */
export declare function UploadQueueProgress({ className }: {
  /** Extra classes for the bar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The header bar; default content is Title, Summary and Actions in a row with the overall Progress under it. */
export declare function UploadQueueHeader({ className, children }: {
  /** Extra classes for the header bar. */
  readonly className?: string;
  /** Replaces the default Title, Summary, Actions and Progress. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Props for {@link UploadQueueItems}. */
export interface UploadQueueItemsProps {
  /** Max height before the rows scroll. */
  readonly maxHeight?: number;
  /** Extra classes for the list. */
  readonly className?: string;
  /** One row per item; default {@link UploadQueueRow} wired to cancel, retry and remove. */
  readonly children?: (item: UploadItem<Blob>, queue: UploadQueueState<Blob>) => ReactNode;
}
/** The rows. */
export declare function UploadQueueItems({ maxHeight, className, children }: UploadQueueItemsProps): import("react/jsx-runtime").JSX.Element;
/** Class names for each part of the {@link UploadQueueList} preset. */
export interface UploadQueueClassNames {
  readonly root?: string;
  readonly header?: string;
  readonly items?: string;
}
/** Props for {@link UploadQueueList}. */
export interface UploadQueueListProps<F extends Blob> {
  /** The queue to show, from `useUploadQueue`. */
  readonly queue: UploadQueueState<F>;
  /** Header title. @default "Uploads" */
  readonly title?: string;
  /** Hide the summary header. */
  readonly hideHeader?: boolean;
  /** Shown when the queue is empty; by default nothing shows (the list hides). @default null */
  readonly empty?: ReactNode;
  /** Max height before the rows scroll. */
  readonly maxHeight?: number;
  /** Root class (alias of `classNames.root`). */
  readonly className?: string;
  /** Extra classes for the root, header and items. @default {} */
  readonly classNames?: UploadQueueClassNames;
}
/** The ready-made queue: Root, Header and Items in their usual order. */
export declare function UploadQueueList<F extends Blob>({ queue, title, hideHeader, empty, maxHeight, className, classNames }: UploadQueueListProps<F>): import("react/jsx-runtime").JSX.Element | null;
/** Every queue part under one name: `UploadQueueView.Root`, `UploadQueueView.Header`, … `UploadQueueList` is the preset. */
export declare const UploadQueueView: {
  readonly Root: typeof UploadQueueRoot;
  readonly Header: typeof UploadQueueHeader;
  readonly Title: typeof UploadQueueTitle;
  readonly Summary: typeof UploadQueueSummary;
  readonly Actions: typeof UploadQueueActions;
  readonly Progress: typeof UploadQueueProgress;
  readonly Items: typeof UploadQueueItems;
  readonly Row: typeof UploadQueueRow;
};
//#endregion