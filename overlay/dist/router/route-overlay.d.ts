import { OverlayKind, OverlaySurface } from "../core/vocabulary.js";
import { DismissPolicy, ModalMode } from "../core/policy.js";
import "../core/index.js";
import { SearchRecord } from "./search.js";
import { MaskedNavigator } from "./context.js";
import { ComponentType } from "react";
import { RegisteredRouter, ToMaskOptions } from "@tanstack/react-router";
//#region src/router/route-overlay.d.ts
/** How opening lands in history: `push` (Back closes it, the default) or `replace` (no history entry). */
export declare const ROUTE_OVERLAY_HISTORY: readonly ["push", "replace"];
/** How opening a route overlay lands in history: one of `ROUTE_OVERLAY_HISTORY`. */
export type RouteOverlayHistory = (typeof ROUTE_OVERLAY_HISTORY)[number];
/** Stack entry names of route overlays are `route:<key>`: devtools, tests and the adapter's own lookup. */
export declare const ROUTE_ENTRY_PREFIX = "route:";
/** The stack entry name for the route overlay `key` (`route:<key>`). */
export declare function routeEntryName(key: string): string;
export interface RouteOverlayBodyProps<P> {
  /** The validated params of the current URL (the last valid ones while the exit animation plays). */
  readonly params: P;
}
/** What `routeOverlay` needs: the `?overlay=` key, how to parse and write its params, and how the overlay opens. */
export interface RouteOverlayOptions<P> {
  /** The `?overlay=` value. Unique among the `RouteOverlays` list. */
  readonly key: string;
  /** Validates the search into params; null = invalid or missing, the overlay stays closed. Plug zod/valibot here. */
  readonly params: (search: SearchRecord) => P | null;
  /** Params → the overlay's own search keys (besides `overlay`). Its keys are what closing removes. */
  readonly toSearch: (params: P) => SearchRecord;
  /**
   * How opening lands in history.
   * @default "push"
   */
  readonly history?: RouteOverlayHistory;
  /**
   * Behaviour and a11y role of the overlay.
   * @default "dialog"
   */
  readonly kind?: OverlayKind;
  /**
   * How the overlay is presented.
   * @default "center"
   */
  readonly surface?: OverlaySurface;
  /** Modal mode; when omitted it follows the kind. */
  readonly modal?: ModalMode;
  /** Partial; `back` defaults to true here (a route overlay is how an app gets Back). */
  readonly dismiss?: Partial<DismissPolicy>;
}
/**
 * The erased face `RouteOverlays` renders. Every `RouteOverlayDef<P>` is one, so
 * a list mixing param types needs no `any`.
 */
export interface RouteOverlayLike {
  readonly key: string;
  /** `route:<key>`: the stack entry's name. */
  readonly name: string;
  /** Renders the overlay, open while the URL names it; mounted once per definition. */
  readonly Entry: ComponentType;
  /** True when `search` opens this overlay with valid params. */
  isOpenIn(search: SearchRecord): boolean;
  /** `search` without this overlay's slice (the page it sits on). */
  closed(search: SearchRecord): SearchRecord;
}
/** A typed route overlay made by `routeOverlay`: list it in `RouteOverlays` and open it by navigating to its `search`. */
export interface RouteOverlayDef<P> extends RouteOverlayLike {
  readonly history: RouteOverlayHistory;
  /** Set by `maskedOverlay`: soft opens show the canonical page URL (O23). Null = plain search param. */
  readonly mask: ((params: P) => MaskedNavigator) | null;
  /** The params `search` opens this overlay with, or null. */
  read(search: SearchRecord): P | null;
  /** `from` (default empty) with this overlay opened at `params`; its previous slice is dropped. */
  search(params: P, from?: SearchRecord): SearchRecord;
}
/**
 * Defines an overlay whose open state is the URL: `?overlay=<key>` plus its params opens `Body`, and Back closes it.
 * Pass the result to `RouteOverlays` and link to it with `RouteOverlayLink`.
 */
export declare function routeOverlay<P>(Body: ComponentType<RouteOverlayBodyProps<P>>, options: RouteOverlayOptions<P>): RouteOverlayDef<P>;
/**
 * O23: the overlay whose canonical home is a page (photo, record). A soft open
 * from the list navigates with a TanStack route mask — the address bar shows
 * `mask(params)` (`/photos/3`) while the list stays rendered with the overlay
 * over it; a hard load of that URL renders the page route, which renders the
 * same body as a page. Pass `unmaskOnReload: true` in the mask to make a
 * reload a hard load too (TanStack's default keeps the overlay on reload).
 */
export declare function maskedOverlay<P, TMaskTo extends string>(def: RouteOverlayDef<P>, mask: (params: P) => ToMaskOptions<RegisteredRouter, string, TMaskTo>): RouteOverlayDef<P>;
//#endregion