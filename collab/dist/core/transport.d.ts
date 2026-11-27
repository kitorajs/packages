//#region src/core/transport.d.ts
/** A broadcast pipe to every OTHER member of one room. */
export interface CollabTransport {
  /** Deliver `data` to every other member (never back to the sender). */
  send(data: unknown): void;
  /** Add a handler for incoming data; returns its removal. */
  subscribe(handler: (data: unknown) => void): () => void;
  /** Leave the room: no more sends or deliveries. */
  close(): void;
}
/** Options for {@link createMemoryHub}. */
export interface MemoryHubOptions {
  /** Simulated one-way latency in ms; 0 (default) delivers synchronously. */
  readonly latencyMs?: number;
}
/** An in-memory room: every transport it hands out reaches the others. For two panes on one page, and for tests. */
export interface MemoryHub {
  /** A new member of the room. */
  connect(): CollabTransport;
  /** Change the simulated latency live (the gallery's latency slider). */
  setLatency(ms: number): void;
  /** Members currently connected. */
  readonly size: number;
}
/** Create an in-memory room (see {@link MemoryHub}). */
export declare function createMemoryHub(opts?: MemoryHubOptions): MemoryHub;
/** A per-client id (`crypto.randomUUID` where available, else a counter + time + random). */
export declare function newClientId(): string;
//#endregion