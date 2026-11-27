import * as React from "react";
import { ImageLoadingStatus } from "@kitora/primitives/core";
//#region src/image.d.ts
/** `object-fit` of the image inside its box. */
type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";
/** The box's corners: `default` follows the skeleton slot (`--dk-skeleton-radius`). */
type ImageRadius = "none" | "sm" | "default" | "lg" | "full";
/** One image a preview handler shows (the shape of the overlay kit's `LightboxItem`). */
interface ImagePreviewItem {
  /** The image shown large: `preview.src` (a high-resolution copy) or the image's own `src`. */
  readonly src: string;
  readonly alt: string;
  readonly caption?: React.ReactNode;
  /** The small copy, for a thumbnail strip: the image's own `src`. */
  readonly thumb?: string;
}
/** Opens the preview: every previewable image of the group (or just this one), the clicked one's index, and the button pressed (focus returns there). */
type ImagePreviewHandler = (items: readonly ImagePreviewItem[], index: number, trigger: HTMLElement) => void;
/** Installs the handler that `Image preview` opens (the overlay kit's `Lightbox` handler, or your own viewer); `null` turns previews off below it. */
declare function ImagePreviewProvider({ open, children }: {
  /** Opens the preview with the group's items, the clicked index and the pressed button; `null` turns previews off below the provider. */
  open: ImagePreviewHandler | null;
  /** The part of the app whose previewable images use this handler. */
  children?: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A gallery: the previewable `Image`s inside it open the handler with all of them, in DOM order, at the clicked one. Renders a
 * `<div>` (`className` lays the gallery out).
 */
declare function ImagePreviewGroup({ className, children, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The preview button's strings (`labels`), English by default. */
interface ImageLabels {
  /** The preview button's name. */
  open: (alt: string) => string;
}
/** The image's English strings, the defaults `labels` overrides. */
declare const DEFAULT_IMAGE_LABELS: ImageLabels;
interface ImageProps extends Omit<React.ComponentProps<"img">, "src" | "children"> {
  /** The image to show. */
  src?: string | undefined;
  /** Tried when `src` fails. */
  fallbackSrc?: string | undefined;
  /** Shown when nothing loads; default a muted box with an image-off icon named by `alt`. */
  fallback?: React.ReactNode;
  /** How the image fills its box (`object-fit`). @default "cover" */
  fit?: ImageFit;
  /** The box's corners. @default "default" (the skeleton slot's radius) */
  radius?: ImageRadius;
  /** Draw a pulsing skeleton while the image loads (none under reduced motion). @default true */
  skeleton?: boolean;
  /** Classes for the `<img>` itself (`className` goes on the box). */
  imageClassName?: string;
  /** Called with `loading`, `loaded` or `error` (after `fallbackSrc` was tried too). */
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void;
  /**
   * Open the image large on click, Enter or Space, through the `ImagePreviewProvider` handler (the overlay kit's `Lightbox`):
   * the box becomes a button named "Open image: {alt}" with an expand hint on hover and focus. `{ src }` shows a high-resolution
   * copy, `{ caption }` a caption. Without a handler the image renders plain.
   */
  preview?: boolean | {
    readonly src?: string;
    readonly caption?: React.ReactNode;
  };
  /** Strings for localisation. */
  labels?: Partial<ImageLabels>;
}
/** An image with a loading skeleton, a fallback source and a fallback node. Renders a `<span>` box around the `<img>`. */
declare function Image({ src, fallbackSrc, fallback, fit, radius, skeleton, alt, width, height, className, style, imageClassName, referrerPolicy, crossOrigin, onLoadingStatusChange, preview, labels: labelsProp, ...imgProps }: ImageProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { DEFAULT_IMAGE_LABELS, Image, type ImageFit, type ImageLabels, ImagePreviewGroup, type ImagePreviewHandler, type ImagePreviewItem, ImagePreviewProvider, type ImageProps, type ImageRadius };