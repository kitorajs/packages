import { Shape } from "./shapes.js";
import { BoardDoc } from "./doc.js";
import { Camera } from "./camera.js";
//#region src/core/serialize.d.ts
/** The file format version this build writes. */
export declare const BOARD_FORMAT_VERSION = 1;
/** The `format` tag every saved board file carries. */
export declare const BOARD_FORMAT = "kitora.whiteboard";
/** A saved board as JSON: format tag, version, shapes in paint order and an optional camera. */
export interface BoardFile {
  /** Always `BOARD_FORMAT`; a file with another tag is refused. */
  readonly format: typeof BOARD_FORMAT;
  /** The format version the file was written with. */
  readonly version: number;
  /** Every shape, bottom first. */
  readonly shapes: readonly Shape[];
  /** The view when the board was saved. */
  readonly camera?: Camera;
}
/** Where boards are saved: a key-value store of serialised boards. Async so a server fits. */
export interface BoardStorage {
  load(key: string): Promise<string | null>;
  save(key: string, json: string): Promise<void>;
}
/** Serialise the document (and optionally the camera) as a `BoardFile` JSON string. */
export declare function serializeBoard(doc: BoardDoc, camera?: Camera): string;
/** The result of parsing a board file: the document and camera, or an error message. */
export type ParseResult = {
  readonly ok: true;
  readonly doc: BoardDoc;
  readonly camera: Camera;
} | {
  readonly ok: false;
  readonly error: string;
};
/** One shape from untrusted JSON, or an error message naming what is wrong. */
export declare function parseShape(v: unknown, index: number): Shape | string;
/** Parse a saved board. Never throws: a broken file comes back as `{ ok: false, error }`. */
export declare function parseBoard(json: string): ParseResult;
//#endregion