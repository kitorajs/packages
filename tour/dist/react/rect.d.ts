import { Rect, Size } from "../core/spotlight.js";
import "../core/index.js";
//#region src/react/rect.d.ts
/** The element's live viewport rect, following scroll, resize and layout shifts; null when there is no element. */
export declare function useTargetRect(el: Element | null): Rect | null;
/** The window's inner size, updated on resize; zero until mounted. */
export declare function useViewportSize(): Size;
//#endregion