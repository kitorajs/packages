import { ReactNode } from "react";
import { LightboxItem } from "@kitora/overlay";
//#region src/ui/image.d.ts
/** An image for `ZoomImage` and `ImageGallery`: the overlay kit's `LightboxItem` (source, thumbnail, alt text, caption). */
export type GalleryImage = LightboxItem;
export interface ZoomImageProps {
  /** The image to show inline and open full size. */
  readonly image: GalleryImage;
  /** CSS aspect ratio of the inline frame (`16/9`, `4/3`); default the image's own. */
  readonly aspect?: string;
  /**
   * `cover` crops into the frame, `contain` letterboxes.
   * @default "cover"
   */
  readonly fit?: "cover" | "contain";
  /** Controlled lightbox open state. */
  readonly open?: boolean;
  /**
   * Whether the lightbox starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the lightbox opens or closes, with whether it is open. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Class for the `<figure>`. */
  readonly className?: string;
}
/** An inline image with an optional aspect ratio and caption that opens full size in the overlay kit's `Lightbox`. */
export declare function ZoomImage({ image, aspect, fit, open: openProp, defaultOpen, onOpenChange, className }: ZoomImageProps): import("react/jsx-runtime").JSX.Element;
export interface ImageGalleryProps {
  /** The images, in order; the lightbox shows all of them, also those past `max`. */
  readonly images: readonly GalleryImage[];
  /**
   * `grid` uniform square tiles; `mosaic` makes the first image span 2×2; `masonry` shows each
   * thumbnail whole at its own aspect ratio, packed into columns by `Masonry` (the tiles keep their
   * order for Tab and screen readers).
   * @default "grid"
   */
  readonly layout?: "grid" | "mosaic" | "masonry";
  /**
   * Tiles per row on wide screens.
   * @default 4
   */
  readonly columns?: 2 | 3 | 4 | 5;
  /** Tiles before a "+N" overlay on the last one; default all. */
  readonly max?: number;
  /**
   * Whether the lightbox wraps from the last image to the first.
   * @default true
   */
  readonly loop?: boolean;
  /**
   * Accessible name; also the Lightbox title.
   * @default "Gallery"
   */
  readonly label?: string;
  /** Rendered over each tile's bottom edge (e.g. a title). */
  readonly renderOverlay?: (image: GalleryImage, index: number) => ReactNode;
  /** Controlled lightbox open state. */
  readonly open?: boolean;
  /**
   * Whether the lightbox starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the lightbox opens or closes, with whether it is open. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Controlled image index in the lightbox. */
  readonly index?: number;
  /**
   * The lightbox's first image when uncontrolled (0-based).
   * @default 0
   */
  readonly defaultIndex?: number;
  /** Called when the lightbox moves to another image, with its index (0-based). */
  readonly onIndexChange?: (index: number) => void;
  /** Class for the grid. */
  readonly className?: string;
  /** A class per part: root (the grid) and tile (each thumbnail button). */
  readonly classNames?: {
    readonly root?: string;
    readonly tile?: string;
  };
}
/** A grid of thumbnails (uniform, a mosaic with the first image large, or a masonry) that opens the overlay kit's `Lightbox` at the clicked image. */
export declare function ImageGallery({ images, layout, columns, max, loop, label, renderOverlay, open: openProp, defaultOpen, onOpenChange, index: indexProp, defaultIndex, onIndexChange, className, classNames }: ImageGalleryProps): import("react/jsx-runtime").JSX.Element;
//#endregion