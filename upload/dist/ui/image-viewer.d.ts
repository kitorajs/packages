//#region src/ui/image-viewer.d.ts
/** Props for {@link ImageViewer}. */
export interface ImageViewerProps {
  /** URL of the image to show. */
  readonly src: string;
  /** Alternative text for the image. */
  readonly alt: string;
  /** Extra classes for the root element. */
  readonly className?: string;
  /** Hide the zoom toolbar. */
  readonly hideToolbar?: boolean;
}
/** Zoomable, pannable, rotatable image. */
export declare function ImageViewer({ src, alt, className, hideToolbar }: ImageViewerProps): import("react/jsx-runtime").JSX.Element;
//#endregion