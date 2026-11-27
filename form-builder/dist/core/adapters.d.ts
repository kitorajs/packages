import { BuilderDoc, IdFactory } from "./types.js";
import { ImportOptions, ImportResult } from "./convert.js";
//#region src/core/adapters.d.ts
/** What `encode` hands back: the text, plus anything the format could not carry. */
export interface EncodeResult {
  readonly text: string;
  /** Human-readable warnings (a non-serializable function member…); empty when lossless. */
  readonly warnings: readonly string[];
}
/** Turns a document into text and back. `decode` never throws: it returns `{ ok: false, error }`. */
export interface BuilderCodec {
  /** Shown on the export / import tabs ("JSON"). */
  readonly label: string;
  /** The download's file name ("form.json"). */
  readonly fileName: string;
  /** The download's media type. */
  readonly mimeType: string;
  encode(doc: BuilderDoc): EncodeResult;
  decode(text: string, opts: ImportOptions, newId: IdFactory): ImportResult;
}
/** Options for `jsonCodec`. */
export interface JsonCodecOptions {
  /** Spaces of indentation; 0 writes one line. Default 2. */
  readonly indent?: number;
  readonly fileName?: string;
}
/** The default codec: the form engine's JSON definition (`toJSON` out, the `fromJSON` check in). */
export declare function jsonCodec(options?: JsonCodecOptions): BuilderCodec;
/** The shared default instance. */
export declare const JSON_CODEC: BuilderCodec;
/** A value now, or later. */
export type MaybePromise<T> = T | Promise<T>;
/** Where a host keeps the encoded document. Either method may be sync or async; a refusal throws. */
export interface BuilderStorage {
  /** The saved text, or null when nothing is saved. */
  load(): MaybePromise<string | null>;
  save(text: string): MaybePromise<void>;
}
/** Storage in a variable: for tests, demos, and a page that saves to its own state. */
export declare function memoryStorage(initial?: string | null): BuilderStorage & {
  readonly peek: () => string | null;
};
//#endregion