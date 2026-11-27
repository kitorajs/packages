//#region src/core/context.d.ts
/** A value a context key can hold. Lists serve the `in` operator. */
export type ContextValue = string | number | boolean | null | undefined | readonly string[];
/** Read access to context keys, all a `when` clause needs. */
export interface ContextReader {
  get(key: string): ContextValue;
}
/**
 * Computes keys on read (K121). `keys` lists exact names; `prefix` claims every
 * key starting with it (`route.` → `route.path`, `route.params.id`). A value set
 * with `set` wins over a provider for the same key.
 */
export interface ContextProvider {
  readonly keys?: readonly string[];
  readonly prefix?: string;
  get(key: string): ContextValue;
}
/** The context key store. */
export interface ContextKeys extends ContextReader {
  /** Sets `key` until the returned function is called; then the value set before it (or nothing) is back. */
  set(key: string, value: ContextValue): () => void;
  /** Adds a provider until the returned function is called. Later providers are asked first. */
  provide(provider: ContextProvider): () => void;
  /** Every set key and its current value (providers are not enumerated), for devtools and the explain trace. */
  snapshot(): Readonly<Record<string, ContextValue>>;
  /** Called after every change made through `set` or `provide`. Providers' own changes are theirs to announce. */
  subscribe(listener: () => void): () => void;
}
/** Creates an empty context key store. */
export declare function createContextKeys(): ContextKeys;
//#endregion