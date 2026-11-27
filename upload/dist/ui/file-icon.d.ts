import { FileKind } from "../core/validate.js";
//#region src/ui/file-icon.d.ts
/** Per-kind tint, light and dark. */
export declare const KIND_TINT: Readonly<Record<FileKind, string>>;
/** The icon for a kind, in a tinted square. */
export declare function FileKindIcon({ kind, className }: {
  /** The kind of file, which picks the icon and its tint. */
  readonly kind: FileKind;
  /** Extra classes for the tinted square. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A thumbnail for a local file: the image itself when it is one, else its kind icon. */
export declare function FileThumb({ file, name, className }: {
  /** The local file or blob to preview. */
  readonly file: Blob;
  /** File name used to tell the kind when `file` is a plain Blob. */
  readonly name?: string;
  /** Extra classes for the thumbnail. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion