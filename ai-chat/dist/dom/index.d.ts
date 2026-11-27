import { Attachment } from "../core/types.js";
import { STICK_THRESHOLD_PX, StickToBottom, StickToBottomOptions, createStickToBottom } from "@kitora/primitives/dom";
//#region src/dom/index.d.ts
/**
 * The seam between a picked File and the `Attachment` a message carries. The default keeps the
 * file local (an object URL for images); a host that uploads first (S3, a CDN, its own API)
 * returns the remote URL instead. `release` frees whatever `fromFile` allocated when a chip is
 * removed before sending.
 */
export interface AttachmentAdapter {
  fromFile(file: File): Attachment | Promise<Attachment>;
  release?(attachment: Attachment): void;
}
/** A process-unique attachment id: time base plus a counter, so two files picked in one tick never collide. */
export declare function createAttachmentId(): string;
/** MIME used when the browser reports none (unknown extensions report ""). */
export declare const FALLBACK_MIME = "application/octet-stream";
/** The default adapter: no upload, an object URL for images so the chip can show a thumbnail. */
export declare const objectUrlAttachments: AttachmentAdapter;
/** Grows `el` to fit its content up to `maxPx`, then lets it scroll. */
export declare function autosizeTextarea(el: HTMLTextAreaElement, maxPx: number): void;
/** Saves `content` as a file named `fileName` through a temporary link. */
export declare function downloadText(fileName: string, content: string, mime?: string): void;
//#endregion
export { STICK_THRESHOLD_PX, type StickToBottom, type StickToBottomOptions, createStickToBottom };