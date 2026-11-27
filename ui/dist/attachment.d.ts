import * as React from "react";
//#region src/attachment.d.ts
/** The attachment densities. */
export declare const ATTACHMENT_VARIANTS: readonly ["card", "chip"];
/** One of `ATTACHMENT_VARIANTS`. */
export type AttachmentVariant = (typeof ATTACHMENT_VARIANTS)[number];
/** Bytes as "12 KB" / "1.4 MB" in the locale (`B`, `KB`, `MB`, `GB`; one decimal under 10). */
declare function formatFileSize(bytes: number, locale?: string): string;
export interface AttachmentProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The file name. */
  name: string;
  /** The size in bytes (formatted for you) or as text; omitted, no size is shown. */
  size?: number | string;
  /** What the file is (`image`, `pdf`, a MIME type…): written as `data-kind`; `image` (or `image/…`) picks the default picture icon. */
  kind?: string;
  /** The icon or thumbnail, instead of the default icon (an `<img>` fills the box). */
  icon?: React.ReactNode;
  /** `card` (two lines, 36px icon) or `chip` (one line, 24px icon). @default "card" */
  variant?: AttachmentVariant;
  /** Upload progress, 0 to 100 (`null` while unknown); omitted, no bar. */
  progress?: number | null;
  /** Called by the remove button; the button shows only when set. */
  onRemove?: () => void;
  /** The remove button's accessible name. @default `Remove ${name}` */
  removeLabel?: string;
  /** The progress bar's accessible name. @default `Uploading ${name}` */
  progressLabel?: string;
}
/** One file card: icon, name, size, optional upload progress and a named remove button. */
declare function Attachment({ name, size, kind, icon, variant, progress, onRemove, removeLabel, progressLabel, className, ...props }: AttachmentProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Attachment, formatFileSize };