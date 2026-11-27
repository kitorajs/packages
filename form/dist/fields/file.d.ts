import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
import "@kitora/upload/core";
//#region src/fields/file.d.ts
/** A picked file as a plain record: its metadata, plus the URL once uploaded (upload-first). */
export interface UploadedFile {
  /** File name. */
  name: string;
  /** Size in bytes. */
  size: number;
  /** MIME type, when the browser reports one. */
  type?: string;
  /** Where the upload landed; absent for metadata-only files. */
  url?: string;
}
/** How picked files leave the form (H29); see the file header. Canonical list. */
export declare const UPLOAD_STRATEGIES: readonly ["upload-first", "multipart"];
/** How picked files leave the form: `upload-first` (upload on select, store URLs) or `multipart` (store the `File`s). */
export type UploadStrategy = (typeof UPLOAD_STRATEGIES)[number];
/** One entry of a file field's value: an uploaded/metadata record, or (multipart) the `File` itself. */
export type FileValue = UploadedFile | File;
export interface FileFieldProps extends BaseFieldProps {
  /** Accepted types, as the native `accept` attribute (`"image/*,.pdf"`); other files are refused with a reason. */
  accept?: string;
  /**
   * Whether more than one file can be picked; otherwise a new file replaces the current one.
   * @default false
   */
  multiple?: boolean;
  /** Largest accepted file size in bytes; bigger files are refused with a reason. */
  maxSizeBytes?: number;
  /** Upload a blob → resolved URL (upload-first). The signal aborts on Cancel or removal. */
  upload?: (file: File, signal: AbortSignal) => Promise<{
    url: string;
  }>;
  /** Default: `"upload-first"` with `upload`, else metadata only. `"multipart"` keeps the `File`s in the value. */
  uploadStrategy?: UploadStrategy;
}
/**
 * File picker with a dropzone, bound to a list of files; `upload` and
 * `uploadStrategy` decide whether files upload on select, post as multipart
 * parts, or stay metadata only (see the file header).
 */
export declare function FileField({ name, multiple, upload, uploadStrategy, accept, maxSizeBytes, ...rest }: FileFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion