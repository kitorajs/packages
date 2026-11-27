import { withAnchoredSurface } from "./anchored/anchored-surface.js";
import { ModalRoot } from "./modal-root.js";
import { withSpecialSurfaces } from "./specials/inline-surface.js";
//#region src/ui/default-renderer.tsx
/**
* The default renderer: `ModalRoot` for the modal surfaces,
* `AnchoredSurface` for `surface: "anchored"` (popovers) and the
* specials for `inline` (push side panels) and `lightbox`. Module-level so its
* component identity is stable (a new one per render would remount every entry).
*/
const DEFAULT_RENDERER = withSpecialSurfaces(withAnchoredSurface(ModalRoot));
//#endregion
export { DEFAULT_RENDERER };
