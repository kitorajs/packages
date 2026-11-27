import { UploadFormatters } from "../core/format.js";
import { Rejection } from "../core/validate.js";
import { DropzoneOptions, DropzoneState } from "../react/use-dropzone.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/dropzone.d.ts
/** Layout of the zone: `compact` = one row, for toolbars and form fields. */
export type DropzoneSize = "default" | "compact";
/** What every Dropzone part reads from {@link DropzoneRoot}. */
export interface DropzoneContextValue {
  readonly zone: DropzoneState;
  readonly options: DropzoneOptions;
  readonly size: DropzoneSize;
}
/** The nearest {@link DropzoneRoot}'s state; throws outside one, so a misplaced part fails loudly instead of rendering inert. */
export declare function useDropzoneContext(): DropzoneContextValue;
/** The hint line the rules imply: "images, .pdf · up to 10 MB · max 5 files". */
export declare function rulesHint(options: DropzoneOptions, format?: UploadFormatters): string;
/** Props for {@link DropzoneRoot}. */
export interface DropzoneRootProps extends DropzoneOptions {
  /** Layout of the zone; `compact` fits it on one row. @default "default" */
  readonly size?: DropzoneSize;
  /** Bring your own `useDropzone` result (to read its state above the parts); default the root runs the hook with these options. */
  readonly zone?: DropzoneState;
  /** Extra classes for the wrapper element. */
  readonly className?: string;
  /** The Dropzone parts: `Dropzone.Area`, `Dropzone.Rejections` and anything else. */
  readonly children: ReactNode;
}
/** Runs the dropzone and shares it with the parts inside. */
export declare function DropzoneRoot({ zone, ...props }: DropzoneRootProps): import("react/jsx-runtime").JSX.Element;
/** Props for {@link DropzoneArea}. */
export interface DropzoneAreaProps {
  /** Accessible name. @default "Upload files" */
  readonly label?: string;
  /** Extra classes for the drop target. */
  readonly className?: string;
  /** What the target shows: usually the icon, title, browse and hint parts. */
  readonly children?: ReactNode;
}
/** The drop target itself; renders the hidden file input. */
export declare function DropzoneArea({ label, className, children }: DropzoneAreaProps): import("react/jsx-runtime").JSX.Element;
/** The upload glyph; `children` replaces it. */
export declare function DropzoneIcon({ className, children }: {
  /** Extra classes for the glyph's wrapper. */
  readonly className?: string;
  /** Replaces the upload glyph. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Props for {@link DropzoneTitle}. */
export interface DropzoneTitleProps {
  /** The idle headline; default "Drop files here" ("Drop files" when compact). */
  readonly children?: ReactNode;
  /** While dragging allowed files. @default "Drop to upload" */
  readonly accepting?: ReactNode;
  /** While dragging refused files. @default "Some of these files are not allowed" */
  readonly rejecting?: ReactNode;
  /** Extra classes for the headline. */
  readonly className?: string;
}
/** The headline, following the drag state. */
export declare function DropzoneTitle({ children, accepting, rejecting, className }: DropzoneTitleProps): import("react/jsx-runtime").JSX.Element;
/** "or browse" (plus "or paste" when paste is on); `children` replaces it. */
export declare function DropzoneBrowse({ className, children }: {
  /** Extra classes for the line. */
  readonly className?: string;
  /** Replaces the "or browse or paste" text. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The rules line; `children` replaces the text built from the rules. Renders nothing when there is nothing to say. */
export declare function DropzoneHint({ className, children }: {
  /** Extra classes for the line. */
  readonly className?: string;
  /** Replaces the text built from the rules. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Props for {@link DropzoneRejections}. */
export interface DropzoneRejectionsProps {
  /** Extra classes for the refusal box. */
  readonly className?: string;
  /** One file's reasons as text; default joins every error's message. Use it to translate by `error.code`. */
  readonly renderReason?: (rejection: Rejection) => ReactNode;
  /** The header for `count` refused files; default "N file(s) not added". Use it to translate. */
  readonly title?: (count: number) => ReactNode;
  /** The Dismiss button's accessible name. @default "Dismiss" */
  readonly dismissLabel?: string;
}
/** The last batch's refusals, dismissible; nothing when every file was accepted. */
export declare function DropzoneRejections({ className, renderReason, title, dismissLabel }: DropzoneRejectionsProps): import("react/jsx-runtime").JSX.Element | null;
/** Class names for each part of the {@link Dropzone} preset. */
export interface DropzoneClassNames {
  readonly root?: string;
  readonly area?: string;
  readonly icon?: string;
  readonly title?: string;
  readonly browse?: string;
  readonly hint?: string;
  readonly rejections?: string;
}
/** Props for the {@link Dropzone} preset. */
export interface DropzoneProps extends DropzoneOptions {
  /** Layout of the zone; `compact` fits it on one row for toolbars and form fields. @default "default" */
  readonly size?: DropzoneSize;
  /** Replaces the default idle title. */
  readonly title?: ReactNode;
  /** Replaces the hint built from the rules. */
  readonly hint?: ReactNode;
  /** Custom content inside the area; gets the zone state. Replaces icon, title, browse and hint. */
  readonly children?: (state: DropzoneState) => ReactNode;
  /** Whether refusals are listed under the zone. @default true */
  readonly showRejections?: boolean;
  /** Root class (alias of `classNames.root`). */
  readonly className?: string;
  /** Extra classes for each part (root, area, icon, title, browse, hint, rejections). @default {} */
  readonly classNames?: DropzoneClassNames;
  /** Accessible name. @default "Upload files" */
  readonly label?: string;
}
/** The ready-made dropzone: the parts above in their usual order. */
declare function DropzonePreset({ size, title, hint, children, showRejections, className, classNames, label, ...options }: DropzoneProps): import("react/jsx-runtime").JSX.Element;
/** A drag-and-drop, click and paste file target: the preset, with every part attached (`Dropzone.Root`, `Dropzone.Area`, …). */
export declare const Dropzone: typeof DropzonePreset & {
  Root: typeof DropzoneRoot;
  Area: typeof DropzoneArea;
  Icon: typeof DropzoneIcon;
  Title: typeof DropzoneTitle;
  Browse: typeof DropzoneBrowse;
  Hint: typeof DropzoneHint;
  Rejections: typeof DropzoneRejections;
};
/** Props for {@link RejectionList}. */
export interface RejectionListProps {
  /** The refused files, each with its reasons. */
  readonly rejections: readonly Rejection[];
  /** Called when the Dismiss button is pressed; omit it to hide the button. */
  readonly onDismiss?: () => void;
  /** Extra classes for the refusal box. */
  readonly className?: string;
  /** One file's reasons; the default joins every error's message. @default `defaultReason` */
  readonly renderReason?: (rejection: Rejection) => ReactNode;
  /** The header for `count` refused files; the default gives "N file(s) not added". Use it to translate. @default `defaultTitle` */
  readonly title?: (count: number) => ReactNode;
  /** The Dismiss button's accessible name. @default "Dismiss" */
  readonly dismissLabel?: string;
}
/** The refusals of a batch, one row per file with every reason. */
export declare function RejectionList({ rejections, onDismiss, className, renderReason, title, dismissLabel }: RejectionListProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};