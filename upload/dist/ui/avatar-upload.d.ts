import { UploadAdapter, UploadResult } from "../core/adapter.js";
//#region src/ui/avatar-upload.d.ts
/** Props for {@link AvatarUpload}. */
export interface AvatarUploadProps {
  /** The current avatar URL. */
  readonly value?: string;
  /** Called with the uploaded URL, or `undefined` on remove. */
  readonly onChange?: (url: string | undefined, result?: UploadResult) => void;
  /** Uploads the cropped image and reports progress. */
  readonly adapter: UploadAdapter<Blob>;
  /** Used for the initials fallback and labels. */
  readonly name?: string;
  /** Diameter in px. @default 72 */
  readonly size?: number;
  /** Exported square side in px. @default 256 */
  readonly outputSize?: number;
  /** Largest source image, in bytes (10 MB). @default 10 * 1024 * 1024 */
  readonly maxSize?: number;
  /** Extra classes for the root element. */
  readonly className?: string;
}
/** A round avatar that uploads a cropped image. */
export declare function AvatarUpload({ value, onChange, adapter, name, size, outputSize, maxSize, className }: AvatarUploadProps): import("react/jsx-runtime").JSX.Element;
//#endregion