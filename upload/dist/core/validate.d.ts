//#region src/core/validate.d.ts
/** The minimal file shape validation reads; a DOM `File` satisfies it. */
export interface FileLike {
  readonly name: string;
  readonly size: number;
  readonly type: string;
}
/** What the dropzone accepts. Every field is optional; an empty object accepts anything. */
export interface UploadRules {
  /** The `<input accept>` grammar: `"image/*,.pdf,application/zip"`. Empty = any type. */
  readonly accept?: string;
  /** Largest file in bytes. */
  readonly maxSize?: number;
  /** Smallest file in bytes (1 refuses empty files). */
  readonly minSize?: number;
  /** Most files held at once, counting ones already in the queue. */
  readonly maxFiles?: number;
}
/** Why a file was refused. A closed set, so a host can translate or branch on it. */
export declare const REJECT_CODES: readonly ["file-too-large", "file-too-small", "file-invalid-type", "too-many-files"];
/** One of {@link REJECT_CODES}. */
export type RejectCode = (typeof REJECT_CODES)[number];
/** A refused file with every reason it failed. */
export interface Rejection<F extends FileLike = FileLike> {
  readonly file: F;
  readonly errors: readonly {
    readonly code: RejectCode;
    readonly message: string;
  }[];
}
/** Parses the accept grammar into lower-cased tokens. */
export declare function parseAccept(accept: string | undefined): readonly string[];
/**
 * True when `file` matches the accept string. Tokens are `.ext`, `type/*` or an
 * exact MIME type. A file with an empty `type` (the browser could not tell)
 * can still match by extension.
 */
export declare function acceptMatches(file: FileLike, accept: string | undefined): boolean;
/** A short human label for the accept string (`"images, .pdf"`), for hints and errors. */
export declare function describeAccept(accept: string | undefined): string;
/** Every per-file rule `file` breaks (the count rule is batch-level, see {@link validateBatch}). */
export declare function validateFile(file: FileLike, rules: UploadRules): Rejection["errors"];
/**
 * Splits an incoming batch into accepted and rejected files. `held` is how many
 * files are already in the queue, so `maxFiles` counts the total; once full,
 * every further valid file is refused with `too-many-files` (files keep their
 * order, so the first ones dropped win the slots).
 */
export declare function validateBatch<F extends FileLike>(files: readonly F[], rules: UploadRules, held?: number): {
  readonly accepted: readonly F[];
  readonly rejected: readonly Rejection<F>[];
};
/** The broad kind of a file, for icons, previews and library filters. */
export declare const FILE_KINDS: readonly ["image", "video", "audio", "pdf", "archive", "text", "other"];
/** One of {@link FILE_KINDS}. */
export type FileKind = (typeof FILE_KINDS)[number];
/** Classifies a file by MIME type, falling back to its extension. */
export declare function fileKind(file: Pick<FileLike, "name" | "type">): FileKind;
//#endregion