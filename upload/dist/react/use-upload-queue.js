"use client";
import { createUploadQueue, queueSummary } from "../core/queue.js";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
//#region src/react/use-upload-queue.ts
/**
* Runs uploads for a component. `adapter` may change between renders (new
* uploads use the latest); `concurrency` and `autoStart` are read once.
*/
function useUploadQueue(options) {
	const [queue] = useState(() => createUploadQueue(options));
	useEffect(() => queue.setAdapter(options.adapter), [queue, options.adapter]);
	useEffect(() => () => queue.cancelAll(), [queue]);
	const items = useSyncExternalStore(queue.subscribe, queue.getItems, queue.getItems);
	const summary = useMemo(() => queueSummary(items), [items]);
	return useMemo(() => ({
		items,
		summary,
		add: queue.add,
		start: queue.start,
		cancel: queue.cancel,
		retry: queue.retry,
		remove: queue.remove,
		cancelAll: queue.cancelAll,
		retryFailed: queue.retryFailed,
		clearFinished: queue.clearFinished
	}), [
		items,
		summary,
		queue
	]);
}
//#endregion
export { useUploadQueue };
