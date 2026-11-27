import { OverlayKind } from "../core/vocabulary.js";
import "../core/index.js";
//#region src/ui/presentation.d.ts
/** Centre-modal widths (O30). `auto` = the content's width up to the viewport; `fit` = shrink-wrap with no max. */
export declare const MODAL_SIZES: readonly ["xs", "sm", "md", "lg", "xl", "auto", "fit"];
/** A centre-modal width: one of `MODAL_SIZES`. */
export type ModalSize = (typeof MODAL_SIZES)[number];
/** `body` = the header/footer stay put and the body scrolls; `overlay` = the whole dialog scrolls inside the viewport (O29). */
export declare const MODAL_SCROLLS: readonly ["body", "overlay"];
/** What scrolls in a modal, the body or the whole dialog: one of `MODAL_SCROLLS`. */
export type ModalScroll = (typeof MODAL_SCROLLS)[number];
/** Logical sides: `start`/`end` follow `dir` (RTL mirrors them and the swipe). */
export declare const SHEET_SIDES: readonly ["start", "end", "top", "bottom"];
/** The logical side a sheet slides from: one of `SHEET_SIDES`. */
export type SheetSide = (typeof SHEET_SIDES)[number];
/** Named sheet widths; a number is pixels. */
export declare const SHEET_WIDTHS: {
  readonly sm: 320;
  readonly md: 400;
  readonly lg: 560;
  readonly xl: 720;
};
/** A named sheet width: a key of `SHEET_WIDTHS`. */
export type SheetWidthToken = keyof typeof SHEET_WIDTHS;
/** A sheet width: a named token or a number of pixels. */
export type SheetWidth = SheetWidthToken | number;
/** Resize clamps for `resizable` sheets: below this a sheet stops being useful; the max keeps a strip of page visible. */
export declare const SHEET_MIN_WIDTH = 280;
/** Largest fraction of the viewport width a resized sheet may take. */
export declare const SHEET_MAX_VIEWPORT_FRACTION = 0.92;
/** Base UI's snap point value: a 0–1 fraction of the viewport height, a pixel number, or a `px`/`rem` string. */
export type SnapPoint = number | `${number}px` | `${number}rem`;
/** Everything `ModalRoot` draws beyond the surface: size, scroll mode, sheet side, width and resizing, snap points, indent, handle. */
export interface SurfacePresentation {
  readonly size: ModalSize;
  readonly scroll: ModalScroll;
  readonly side: SheetSide;
  readonly width: SheetWidth;
  /** Drag the inner edge to resize (start/end sheets). */
  readonly resizable: boolean;
  /** localStorage key the resized width persists under; null = not persisted. */
  readonly persistWidthKey: string | null;
  readonly snapPoints: readonly SnapPoint[] | null;
  /** Controlled snap point (with `onSnapPointChange`); undefined = uncontrolled from `defaultSnapPoint`. */
  readonly snapPoint: SnapPoint | null | undefined;
  readonly defaultSnapPoint: SnapPoint | null | undefined;
  readonly onSnapPointChange: ((point: SnapPoint | null) => void) | null;
  /** Scale the page behind a bottom sheet (`OverlayIndent` wraps the page). */
  readonly indent: boolean;
  /** Drag handle bar on bottom sheets. */
  readonly handle: boolean;
  /** Extra classes on the popup (escape hatch for one-off chrome; layout should come from the props above). */
  readonly className: string | null;
}
/** The defaults per kind: a blocking decision is narrow, everything else medium. */
export declare function defaultPresentation(kind: OverlayKind): SurfacePresentation;
/** What a preset passes: any subset; the rest from `defaultPresentation(kind)`. */
export type PresentationInput = Partial<SurfacePresentation>;
/** Carries a preset's presentation to `ModalRoot` around `<Overlay.Content>`. */
export declare const PresentationContext: import("react").Context<Partial<SurfacePresentation> | null>;
declare module "../react/surface" {
  interface OverlaySurfaceOptions {
    /** `ModalRoot`'s size, scroll, side, width, snap points… for an entry no preset wraps. */
    readonly presentation?: PresentationInput;
  }
}
/**
 * The presentation for an entry of `kind`: the opener's `presentation` option
 * when it gave one, else the nearest preset's context, merged key by key over
 * the kind's defaults so an explicit `undefined` keeps the default.
 */
export declare function usePresentation(kind: OverlayKind, fromOptions?: PresentationInput): SurfacePresentation;
/** The pixel width of a sheet width token or number. */
export declare function sheetWidthPx(width: SheetWidth): number;
//#endregion