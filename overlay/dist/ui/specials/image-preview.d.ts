import { ReactNode } from "react";
//#region src/ui/specials/image-preview.d.ts
export interface ImagePreviewLightboxProps {
  /** The app whose ui `Image` previews open in the lightbox. */
  readonly children?: ReactNode;
}
/** Fills ui's `ImagePreviewProvider` with the `Lightbox`; must sit under an overlay runtime (`OverlayProvider`). */
export declare function ImagePreviewLightbox({ children }: ImagePreviewLightboxProps): import("react/jsx-runtime").JSX.Element;
//#endregion