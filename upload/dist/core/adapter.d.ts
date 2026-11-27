//#region src/core/adapter.d.ts
/** Bytes sent so far out of the total. */
export interface UploadProgress {
  readonly loaded: number;
  readonly total: number;
}
/** What a finished upload hands back; every field is optional because backends differ. */
export interface UploadResult {
  /** Where the stored file can be fetched. */
  readonly url?: string;
  /** The backend's id for the stored file. */
  readonly id?: string;
  /** Anything else the backend returned, flattened to strings. */
  readonly meta?: Readonly<Record<string, string>>;
}
/** Per-call context: cancellation and progress reporting. */
export interface UploadContext {
  /** Aborted when the user cancels or the queue is disposed; the adapter must reject promptly. */
  readonly signal: AbortSignal;
  /** Called as bytes go out; `loaded` must never go backwards within one call. */
  readonly onProgress: (progress: UploadProgress) => void;
}
/** The one seam between the kit and a storage backend. */
export interface UploadAdapter<F extends Blob = File> {
  upload(file: F, context: UploadContext): Promise<UploadResult>;
}
/** The error every shipped adapter rejects with on abort; test for it with {@link isAbortError}. */
export declare function abortError(): DOMException;
/** True for a cancellation (ours or the platform's `fetch`/XHR AbortError), so a queue can tell cancel from failure. */
export declare function isAbortError(error: unknown): boolean;
/** Resolves after `ms`, or rejects with {@link abortError} as soon as `signal` aborts. */
export declare function delay(ms: number, signal?: AbortSignal): Promise<void>;
/** A backend that takes a file in pieces (tus, S3 multipart, GCS resumable, your own API). */
export interface ChunkTransport<F extends Blob = File> {
  /** Opens an upload session; called once per file, not again on resume. */
  start(file: F, signal: AbortSignal): Promise<{
    readonly sessionId: string;
  }>;
  /** Sends `chunk`, which starts at byte `offset`. `onProgress` reports bytes of this chunk sent so far. */
  sendChunk(args: {
    readonly sessionId: string;
    readonly chunk: Blob;
    readonly offset: number;
    readonly total: number;
    readonly signal: AbortSignal;
    readonly onProgress: (sentInChunk: number) => void;
  }): Promise<void>;
  /** Closes the session once every byte is acknowledged. */
  finish(args: {
    readonly sessionId: string;
    readonly file: F;
    readonly signal: AbortSignal;
  }): Promise<UploadResult>;
}
/** How far a file got: its session and the bytes the backend acknowledged. */
export interface ResumePoint {
  readonly sessionId: string;
  readonly offset: number;
}
/** Where resume points live; a `Map` works, so does a wrapper over IndexedDB or localStorage. */
export interface ResumeStore {
  get(key: string): ResumePoint | undefined;
  set(key: string, point: ResumePoint): void;
  delete(key: string): void;
}
/** Options for {@link createChunkedAdapter}. */
export interface ChunkedAdapterOptions<F extends Blob = File> {
  readonly transport: ChunkTransport<F>;
  /** Bytes per chunk; default 1 MiB (S3 multipart needs at least 5 MiB). */
  readonly chunkSize?: number;
  /** Where resume points are kept. Default: a Map owned by this adapter instance. */
  readonly store?: ResumeStore;
  /** The resume key for a file. Default: name, size and lastModified. */
  readonly fingerprint?: (file: F) => string;
}
/** Default chunk size: 1 MiB. */
export declare const DEFAULT_CHUNK_SIZE: number;
/**
 * Sends a file chunk by chunk. After every acknowledged chunk it records the
 * offset, so a later `upload` of the same file (a retry after an error, or
 * after a cancel) skips straight to the first unacknowledged byte.
 */
export declare function createChunkedAdapter<F extends Blob = File>(options: ChunkedAdapterOptions<F>): UploadAdapter<F> & {
  readonly store: ResumeStore;
};
/** Options for the simulated adapters. */
export interface FakeUploadOptions {
  /** Simulated throughput; default 1.5 MB/s. */
  readonly bytesPerSecond?: number;
  /** Tick between progress events in ms; default 80. */
  readonly tickMs?: number;
  /** Chance (0–1) that an upload, or a chunk, fails part-way; default 0. */
  readonly failRate?: number;
  /** Fail every file whose name matches, every time (deterministic demos and tests). */
  readonly failWhen?: (name: string) => boolean;
  /** Random source in [0, 1); default `Math.random`, injectable for tests. */
  readonly random?: () => number;
}
/** A whole-file adapter with simulated progress, for demos and tests. */
export declare function createFakeAdapter(options?: FakeUploadOptions): UploadAdapter<Blob>;
/** A chunk transport with simulated network time, for showing resume. */
export declare function createFakeTransport(options?: FakeUploadOptions): ChunkTransport<Blob>;
//#endregion