//#region src/core/adapter.ts
/** The error every shipped adapter rejects with on abort; test for it with {@link isAbortError}. */
function abortError() {
	return new DOMException("The upload was canceled", "AbortError");
}
/** True for a cancellation (ours or the platform's `fetch`/XHR AbortError), so a queue can tell cancel from failure. */
function isAbortError(error) {
	return error instanceof DOMException ? error.name === "AbortError" : error instanceof Error && error.name === "AbortError";
}
/** Resolves after `ms`, or rejects with {@link abortError} as soon as `signal` aborts. */
function delay(ms, signal) {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			reject(abortError());
			return;
		}
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, ms);
		const onAbort = () => {
			clearTimeout(timer);
			reject(abortError());
		};
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
/** Default chunk size: 1 MiB. */
const DEFAULT_CHUNK_SIZE = 1048576;
function defaultFingerprint(file) {
	const name = file instanceof File ? file.name : "blob";
	const modified = file instanceof File ? file.lastModified : 0;
	return `${name}:${file.size}:${modified}`;
}
/**
* Sends a file chunk by chunk. After every acknowledged chunk it records the
* offset, so a later `upload` of the same file (a retry after an error, or
* after a cancel) skips straight to the first unacknowledged byte.
*/
function createChunkedAdapter(options) {
	const chunkSize = options.chunkSize ?? 1048576;
	const store = options.store ?? /* @__PURE__ */ new Map();
	const fingerprint = options.fingerprint ?? defaultFingerprint;
	return {
		store,
		async upload(file, { signal, onProgress }) {
			const key = fingerprint(file);
			let point = store.get(key);
			if (!point) {
				const { sessionId } = await options.transport.start(file, signal);
				point = {
					sessionId,
					offset: 0
				};
				store.set(key, point);
			}
			const total = file.size;
			let offset = point.offset;
			onProgress({
				loaded: offset,
				total
			});
			while (offset < total) {
				const end = Math.min(offset + chunkSize, total);
				const base = offset;
				await options.transport.sendChunk({
					sessionId: point.sessionId,
					chunk: file.slice(offset, end),
					offset,
					total,
					signal,
					onProgress: (sent) => onProgress({
						loaded: base + sent,
						total
					})
				});
				offset = end;
				point = {
					sessionId: point.sessionId,
					offset
				};
				store.set(key, point);
				onProgress({
					loaded: offset,
					total
				});
			}
			const result = await options.transport.finish({
				sessionId: point.sessionId,
				file,
				signal
			});
			store.delete(key);
			return result;
		}
	};
}
const FAKE_DEFAULTS = {
	bytesPerSecond: 1572864,
	tickMs: 80
};
function nameOf(file) {
	return file instanceof File ? file.name : "blob";
}
/** Simulated progress over `bytes`, failing part-way when told to. */
async function simulate(bytes, name, options, signal, onSent) {
	const rate = options.bytesPerSecond ?? FAKE_DEFAULTS.bytesPerSecond;
	const tick = options.tickMs ?? FAKE_DEFAULTS.tickMs;
	const random = options.random ?? Math.random;
	const failAt = options.failWhen?.(name) || random() < (options.failRate ?? 0) ? bytes * (.3 + random() * .4) : Number.POSITIVE_INFINITY;
	let sent = 0;
	while (sent < bytes) {
		await delay(tick, signal);
		sent = Math.min(bytes, sent + rate * tick / 1e3 * (.7 + random() * .6));
		if (sent >= failAt) throw new Error("Connection reset by the server");
		onSent(Math.floor(sent));
	}
}
/** A whole-file adapter with simulated progress, for demos and tests. */
function createFakeAdapter(options = {}) {
	return { async upload(file, { signal, onProgress }) {
		await simulate(file.size, nameOf(file), options, signal, (loaded) => onProgress({
			loaded,
			total: file.size
		}));
		return {
			id: `fake_${Math.floor((options.random ?? Math.random)() * 1e9).toString(36)}`,
			url: URL.createObjectURL(file)
		};
	} };
}
/** A chunk transport with simulated network time, for showing resume. */
function createFakeTransport(options = {}) {
	let sessions = 0;
	return {
		async start(_file, signal) {
			await delay(120, signal);
			sessions += 1;
			return { sessionId: `session_${sessions}` };
		},
		async sendChunk({ chunk, signal, onProgress, sessionId }) {
			await simulate(chunk.size, sessionId, options, signal, onProgress);
		},
		async finish({ sessionId, file, signal }) {
			await delay(120, signal);
			return {
				id: sessionId,
				url: URL.createObjectURL(file)
			};
		}
	};
}
//#endregion
export { DEFAULT_CHUNK_SIZE, abortError, createChunkedAdapter, createFakeAdapter, createFakeTransport, delay, isAbortError };
