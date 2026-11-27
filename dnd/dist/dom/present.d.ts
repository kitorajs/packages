import { FeedbackMode } from "../core/vocabulary.js";
import { DragSource } from "../core/types.js";
import { FrameScheduler } from "./pointer-sensor.js";
import { DomDnd } from "./dom-dnd.js";
import { MotionPolicy } from "./motion.js";
import { Preview, PreviewRenderer } from "./preview.js";
import { DropIndicatorHandle } from "./indicator.js";
//#region src/dom/present.d.ts
/** How the drop slot is shown: siblings make room, a line on the target, or nothing. */
export declare const INDICATOR_KINDS: readonly ["gap", "line", "none"];
/** How the drop slot is shown: one of `INDICATOR_KINDS`. */
export type IndicatorKind = (typeof INDICATOR_KINDS)[number];
/** How long the landing highlight stays (D74), in ms; the CSS animation reads `--dnd-flash-duration` and should match. */
export declare const FLASH_MS = 700;
/** `attachPresentation` options; every field is optional (feedback defaults to `clone`). */
export interface PresentationOptions<TData> {
  /** Default `clone`. */
  readonly feedback?: FeedbackMode;
  /** App-rendered preview content (D19) for `clone` feedback; default a sanitized clone of the source. */
  readonly renderPreview?: PreviewRenderer<DragSource<TData>>;
  /** Default `gap`. */
  readonly indicator?: IndicatorKind;
  /** Default `auto` (follows `prefers-reduced-motion`). */
  readonly motion?: MotionPolicy;
  /** Animate the drop (D72); default true. */
  readonly dropAnimation?: boolean;
  /** Flash the item after it lands (D74); default true. */
  readonly flash?: boolean;
  /** False forces the measured indicator path where Anchor Positioning exists (comparison demos, tests). */
  readonly anchor?: boolean;
  /** False forces the fixed-position preview where the Popover API exists. */
  readonly topLayer?: boolean;
  /** Waits for the app's commit to render; default `requestAnimationFrame`. Tests inject a manual one. */
  readonly schedule?: FrameScheduler;
}
/** The live presentation; mostly for demos and tests. */
export interface Presentation {
  /** The preview of the drag in progress or settling; null otherwise. */
  preview(): Preview | null;
  /** The line indicator, once a drag has needed one. */
  indicator(): DropIndicatorHandle | null;
  /** Resolves when the last drop has finished settling (animation, cleanup, focus, flash set). */
  settled(): Promise<void>;
  /** Ends any settle at once, removes the preview and indicator, and stops watching the engine. */
  destroy(): void;
}
/** Presents drags on `dnd`; see the file header. Returns the handle whose `destroy` detaches it. */
export declare function attachPresentation<TData>(dnd: DomDnd<TData>, options?: PresentationOptions<TData>): Presentation;
//#endregion