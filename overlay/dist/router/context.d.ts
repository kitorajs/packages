import { UseNavigateResult } from "@tanstack/react-router";
//#region src/router/context.d.ts
/**
 * Performs a masked navigation (O23) to `href` with the router's `navigate`.
 * Built by `maskedOverlay`, where the app's typed mask target is known, so the
 * adapter itself never names a route.
 */
export type MaskedNavigator = (navigate: UseNavigateResult<string>, href: string, replace: boolean) => void;
/** How a route overlay navigation lands in history. */
export interface OverlayNavigation {
  /** True = replace the current history entry (prev/next, `history: "replace"`); false = push (Back closes). */
  readonly replace: boolean;
  /** A masked navigation (O23): shows another URL while the overlay renders; null = a plain search change. */
  readonly masked: MaskedNavigator | null;
}
//#endregion