import { ImagePreviewHost } from "./image-preview-host.js";
import { Lightbox } from "./lightbox.js";
import { jsx } from "react/jsx-runtime";
//#region src/ui/specials/image-preview.tsx
/** Fills ui's `ImagePreviewProvider` with the `Lightbox`; must sit under an overlay runtime (`OverlayProvider`). */
function ImagePreviewLightbox({ children }) {
	return /* @__PURE__ */ jsx(ImagePreviewHost, {
		lightbox: Lightbox,
		children
	});
}
//#endregion
export { ImagePreviewLightbox };
