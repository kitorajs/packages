import { ResizeEdge } from "../core/vocabulary.js";
//#region src/dom/chrome.d.ts
/**
 * The base rules. Drag regions and grips take `touch-action: none` so a finger
 * drags the window instead of panning the page (W103), and never select text;
 * grips disappear where the core refuses a resize (maximised, fullscreen,
 * minimised, collapsed via the frame height, or not resizable).
 */
export declare const BASE_STYLE: string;
/** Injects `BASE_STYLE` once into the document head or the shadow root that holds `el`. */
export declare function ensureBaseStyle(el: Element): void;
/** The grip band for the current primary pointer (W7, W106). Read when a window mounts. */
export declare function gripBand(view: Window | null): number;
/**
 * Inline placement of one grip inside the window box: `band` px thick, corners
 * `CORNER_GRIP_FACTOR` bands long. The top edge and the top corners stay at the
 * fine band whatever the pointer: the title bar lives there, and a coarse band
 * would turn a finger on the title (a move) into a resize from the top (found
 * by the touch check in `task windows:drag`). Top corners are long and thin for
 * the same reason, so the title bar's buttons stay pressable.
 */
export declare function gripStyle(edge: ResizeEdge, band: number): Partial<CSSStyleDeclaration>;
/** Appends the eight grips to `windowEl`; returns their removal. */
export declare function createGrips(windowEl: HTMLElement, band: number): () => void;
//#endregion