import { PopoutKind } from "../core/vocabulary.js";
import { FloatBounds } from "../core/types.js";
//#region src/popout/index.d.ts
/** The window the dock renders into; the same shape as the react layer's `PopoutWindow` (structural, so this entry needs no React). */
export interface BrowserPopoutWindow {
  readonly container: HTMLElement;
  readonly document: Document;
  close(): void;
  onClose(listener: () => void): void;
  bounds(): FloatBounds;
}
/** What `open` receives; the same shape as the react layer's `PopoutRequest`. */
export interface BrowserPopoutRequest {
  readonly id: string;
  readonly title: string;
  readonly kind: PopoutKind;
  readonly bounds: FloatBounds | null;
  readonly document: Document;
}
/** Options for the browser popout host: the size of a popout opened without bounds and the closed-window poll. */
export interface BrowserPopoutOptions {
  /**
   * Size of a popout opened without bounds, px.
   * @default { width: 640, height: 420 }
   */
  readonly defaultSize?: {
    readonly width: number;
    readonly height: number;
  };
  /**
   * Backstop poll of `window.closed`, ms (DK63).
   * @default 500
   */
  readonly closedPollMs?: number;
}
/** The default popout size, px. */
export declare const DEFAULT_POPOUT_SIZE: {
  readonly width: 640;
  readonly height: 420;
};
/** How often the host checks `closed` when `pagehide` never came, ms. */
export declare const POPOUT_CLOSED_POLL_MS = 500;
/** The area windows may use: the opener's screen in screen px. */
export interface ScreenArea {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/**
 * DK64: `bounds` moved (and if need be shrunk) to lie inside `area`. Pure, so
 * the clamping is tested without a screen.
 */
export declare function clampBounds(bounds: FloatBounds, area: ScreenArea): FloatBounds;
/**
 * Copies the opener's styles and theme into `target` and keeps them in sync;
 * returns the stop function. Exported for hosts that open their own windows.
 */
export declare function mirrorStyles(source: Document, target: Document): () => void;
/** A `PopoutHost` on the browser's windows (DK59, DK60, DK62–DK64). Pass it to `<Dock popoutHost>`. */
export declare function browserPopoutHost(options?: BrowserPopoutOptions): {
  open(request: BrowserPopoutRequest): Promise<BrowserPopoutWindow | null>;
};
//#endregion