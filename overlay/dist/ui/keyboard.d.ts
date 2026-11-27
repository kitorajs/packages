//#region src/ui/keyboard.d.ts
/** How far the keyboard (or any bottom chrome) reaches up into the layout viewport, in px. */
export declare const KEYBOARD_INSET_VAR = "--overlay-keyboard-inset";
/** How far the visual viewport is panned down from the layout viewport's top (iOS scrolls it to reveal a focused input), in px. */
export declare const VIEWPORT_TOP_VAR = "--overlay-viewport-top";
/** The visible part of the layout viewport: `top` px hidden above, `bottom` px hidden below (the keyboard). */
export interface ViewportInsets {
  readonly top: number;
  readonly bottom: number;
}
/** Nothing hidden: the value before the first measurement, on the server, and while the surface is inactive. */
export declare const NO_INSETS: ViewportInsets;
/** The subset of `VisualViewport` the measurement reads (so tests and odd hosts can pass a plain object). */
export interface VisualViewportLike {
  readonly height: number;
  readonly offsetTop: number;
}
/**
 * Pure: the insets for a layout viewport of `layoutHeight` px, the visual
 * viewport, and the VirtualKeyboard rect height (0 when absent or not
 * overlaying). Rounded to whole px so sub-pixel zoom noise never re-renders;
 * never negative (pinch-zoom makes the visual viewport SMALLER without a
 * keyboard, which is why a zoomed page still reports an inset — harmless, the
 * sheet just sits at the visible bottom).
 */
export declare function viewportInsets(layoutHeight: number, vv: VisualViewportLike | null, keyboardRectHeight?: number): ViewportInsets;
/**
 * The current insets while `active` (an open modal surface); `NO_INSETS`
 * otherwise and on the server, so closed overlays add no listeners.
 */
export declare function useViewportInsets(active: boolean): ViewportInsets;
/** Custom properties for an inline `style` (React's `CSSProperties` has no `--*` keys; a spread is not excess-checked). */
export type CssVars = Readonly<Record<`--${string}`, string>>;
/** The two CSS variables as an inline style fragment (spread into the surface's style). */
export declare function insetVars(i: ViewportInsets): CssVars;
//#endregion