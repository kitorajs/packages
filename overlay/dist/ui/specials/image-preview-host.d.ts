import { LightboxProps } from "./lightbox.js";
import { ComponentType, ReactNode } from "react";
//#region src/ui/specials/image-preview-host.d.ts
export interface ImagePreviewHostProps {
  /** The lightbox to open previews in; `null` until it has loaded (a preview asked for meanwhile waits for it). */
  readonly lightbox: ComponentType<LightboxProps> | null;
  /** Called on every preview, before the lightbox opens (the provider starts loading it). */
  readonly onPreview?: () => void;
  /** The app whose ui `Image` previews open in the lightbox. */
  readonly children?: ReactNode;
}
/** Fills ui's `ImagePreviewProvider` with `lightbox`; must sit under an overlay runtime (`OverlayProvider`). */
export declare function ImagePreviewHost({ lightbox: Lightbox, onPreview, children }: ImagePreviewHostProps): import("react/jsx-runtime").JSX.Element;
//#endregion