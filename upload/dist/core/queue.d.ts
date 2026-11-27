import { UploadAdapter, UploadResult } from "./adapter.js";
//#region src/core/queue.d.ts
/** Where one item is in its life. */
export declare const UPLOAD_STATUSES: readonly ["queued", "uploading", "done", "error", "canceled"];
/** One of {@link UPLOAD_STATUSES}. */
export type UploadStatus = (typeof UPLOAD_STATUSES)[number];
/** One file in the queue. */
export interface UploadItem<F extends Blob = File> {
  readonly id: string;
  readonly file: F;
  readonly name: string;
  readonly size: number;
  readonly status: UploadStatus;
  /** Bytes acknowledged so far. */
  readonly loaded: number;
  /** Smoothed throughput in bytes per second while uploading, else 0. */
  readonly rate: number;
  /** How many times it has been started (retries included). */
  readonly attempts: number;
  readonly error?: string;
  readonly result?: UploadResult;
  /** Wall-clock ms of the last progress sample, for the rate. */
  readonly sampledAt?: number;
}
/** Every transition the queue makes. */
export type QueueAction<F extends Blob = File> = {
  readonly type: "add";
  readonly items: readonly UploadItem<F>[];
} | {
  readonly type: "start";
  readonly id: string;
  readonly at: number;
} | {
  readonly type: "progress";
  readonly id: string;
  readonly loaded: number;
  readonly at: number;
} | {
  readonly type: "done";
  readonly id: string;
  readonly result: UploadResult;
} | {
  readonly type: "fail";
  readonly id: string;
  readonly error: string;
} | {
  readonly type: "cancel";
  readonly id: string;
} | {
  readonly type: "retry";
  readonly id: string;
} | {
  readonly type: "remove";
  readonly id: string;
} | {
  readonly type: "clear-finished";
};
/** The pure transition function. Out-of-order events (progress after cancel) are ignored. */
export declare function queueReducer<F extends Blob>(items: readonly UploadItem<F>[], action: QueueAction<F>): readonly UploadItem<F>[];
/** Ids to start now: queued items in order, up to the free slots under `concurrency`. */
export declare function pickNext<F extends Blob>(items: readonly UploadItem<F>[], concurrency: number): readonly string[];
/** Aggregate numbers for a queue header: counts, bytes and overall percent. */
export interface QueueSummary {
  readonly total: number;
  readonly queued: number;
  readonly uploading: number;
  readonly done: number;
  readonly failed: number;
  readonly canceled: number;
  readonly bytes: number;
  readonly loaded: number;
  /** 0–100 over the items still counted (canceled excluded). */
  readonly percent: number;
  /** Combined rate of the running items. */
  readonly rate: number;
  /** Seconds left at the current rate, or `undefined` when unknown. */
  readonly eta: number | undefined;
}
/** Summarises a queue; canceled items do not count towards bytes or percent. */
export declare function queueSummary<F extends Blob>(items: readonly UploadItem<F>[]): QueueSummary;
/** Options for {@link createUploadQueue}. */
export interface UploadQueueOptions<F extends Blob = File> {
  readonly adapter: UploadAdapter<F>;
  /** Uploads running at once; default 3. */
  readonly concurrency?: number;
  /** Start uploads as soon as files are added; default true. When false, call `start()`. */
  readonly autoStart?: boolean;
  /** Called once per item that finishes. */
  readonly onComplete?: (item: UploadItem<F>) => void;
  /** Called once per item that fails (not on cancel). */
  readonly onError?: (item: UploadItem<F>) => void;
  /** Clock for rates; injectable for tests. */
  readonly now?: () => number;
  /** Id source; injectable for tests. */
  readonly createId?: () => string;
}
/** The store `createUploadQueue` returns. */
export interface UploadQueue<F extends Blob = File> {
  getItems(): readonly UploadItem<F>[];
  subscribe(listener: () => void): () => void;
  /** Adds files; returns their ids. */
  add(files: readonly F[]): readonly string[];
  /** Starts queued items when `autoStart` is off. */
  start(): void;
  /** Aborts a queued or uploading item and marks it canceled. */
  cancel(id: string): void;
  /** Queues a failed or canceled item again. */
  retry(id: string): void;
  /** Aborts an item if it is running and drops it from the list. */
  remove(id: string): void;
  /** Cancels every queued and uploading item. */
  cancelAll(): void;
  /** Queues every failed item again. */
  retryFailed(): void;
  /** Drops the done and canceled items from the list. */
  clearFinished(): void;
  /** Swaps the adapter for uploads that start from now on. */
  setAdapter(adapter: UploadAdapter<F>): void;
  /** Cancels everything and stops notifying. */
  dispose(): void;
}
/** Default number of uploads running at once. */
export declare const DEFAULT_CONCURRENCY = 3;
/** Creates a queue store. See {@link UploadQueue}. */
export declare function createUploadQueue<F extends Blob = File>(options: UploadQueueOptions<F>): UploadQueue<F>;
//#endregion