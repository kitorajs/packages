import { QueueSummary, UploadItem, UploadQueue, UploadQueueOptions } from "../core/queue.js";
//#region src/react/use-upload-queue.d.ts
/** What {@link useUploadQueue} returns: the store's actions plus its items and a summary. */
export interface UploadQueueState<F extends Blob = File> extends Omit<UploadQueue<F>, "getItems" | "subscribe" | "dispose" | "setAdapter"> {
  /** Every item in the queue, in the order added. */
  readonly items: readonly UploadItem<F>[];
  /** Counts, bytes, percent and rate over the items. */
  readonly summary: QueueSummary;
}
/**
 * Runs uploads for a component. `adapter` may change between renders (new
 * uploads use the latest); `concurrency` and `autoStart` are read once.
 */
export declare function useUploadQueue<F extends Blob = File>(options: UploadQueueOptions<F>): UploadQueueState<F>;
//#endregion