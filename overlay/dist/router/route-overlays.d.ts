import { RouteOverlayDef, RouteOverlayLike } from "./route-overlay.js";
import { AnchorHTMLAttributes, ReactNode } from "react";
//#region src/router/route-overlays.d.ts
export interface RouteOverlaysProps {
  /** The route overlay definitions (from `routeOverlay`) the URL can open; each stays mounted under its key. */
  readonly overlays: readonly RouteOverlayLike[];
  /**
   * O25: whether a path change closes every root entry with `route`, asking guards first.
   * @default true
   */
  readonly closeOnNavigate?: boolean;
  /**
   * Whether non-route entries opened with `dismiss.back: true` get a history sentinel, so Back closes them.
   * @default true
   */
  readonly backSentinel?: boolean;
  /** The page; `useRouteOverlay` and `RouteOverlayLink` work anywhere inside it. */
  readonly children?: ReactNode;
}
/**
 * Renders the route overlays the URL opens and ties the overlay stack to the router: Back and path changes
 * close overlays through their guards. Place it once under the router and `OverlayProvider`.
 */
export declare function RouteOverlays({ overlays, closeOnNavigate, backSentinel, children }: RouteOverlaysProps): import("react/jsx-runtime").JSX.Element;
/** What `useRouteOverlay` returns: the current params and the calls that open, update and close one route overlay. */
export interface RouteOverlayControls<P> {
  /** The params the URL opens it with now, or null when closed. */
  readonly params: P | null;
  /** Opens it (push, or replace with `history: "replace"`); a masked definition shows its page URL (O23). */
  open(params: P): void;
  /** Changes the params while open with a replace: the body re-renders, nothing remounts or re-animates (O24). */
  setParams(params: P): void;
  /** Closes it through the stack (guards apply), which then takes the slice off the URL. */
  close(): void;
  /** The shareable href that opens it at `params` on the current page. */
  href(params: P): string;
}
/** Open, update and close one route overlay from anywhere under `RouteOverlays`. */
export declare function useRouteOverlay<P>(def: RouteOverlayDef<P>): RouteOverlayControls<P>;
export interface RouteOverlayLinkProps<P> extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** The route overlay the link opens. */
  readonly overlay: RouteOverlayDef<P>;
  /** The params it opens with. */
  readonly params: P;
}
/**
 * A real link to a route overlay: `href` is the shareable deep link (middle
 * click, copy link, new tab work), a plain click opens it in place through
 * `useRouteOverlay().open` (push, or the mask for a masked definition).
 */
export declare function RouteOverlayLink<P>({ overlay, params, onClick, children, ...rest }: RouteOverlayLinkProps<P>): import("react/jsx-runtime").JSX.Element;
//#endregion