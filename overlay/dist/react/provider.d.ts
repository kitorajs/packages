import { OverlaySurface } from "../core/vocabulary.js";
import { OverlayId, OverlayIdFactory } from "../core/ids.js";
import { EntrySpec, OverlayTicket } from "../core/stack.js";
import "../core/index.js";
import { OverlayMessages } from "./messages.js";
import { OverlaySurfaceOptions, SurfaceRenderer } from "./surface.js";
import { GuardConfirmViewProps } from "./confirm-view.js";
import { OverlayRuntime } from "./context.js";
import { ComponentType, ReactNode } from "react";
//#region src/react/provider.d.ts
/** `EntrySpec.name` of the guard confirm entries, for tests, devtools and `data-*` hooks. */
export declare const GUARD_CONFIRM_NAME = "overlay-guard-confirm";
/** Options for `createOverlayRuntime`; deterministic ids and the guard confirm's surface. */
export interface OverlayRuntimeOptions {
  /** Id factory (deterministic ids for SSR or tests); default a per-stack counter. */
  readonly createId?: OverlayIdFactory;
  /** Surface of the guard confirm; default `center`. */
  readonly confirmSurface?: OverlaySurface;
}
/**
 * A stack with its root host and the guard-confirm wiring. Plain function, so a
 * test (or a module-level `overlays` from the imperative API) can own one outside React and
 * hand it to `OverlayProvider runtime`.
 */
export declare function createOverlayRuntime(options?: OverlayRuntimeOptions): OverlayRuntime;
export interface OverlayProviderProps {
  /** Draws every entry (presets supply the Base UI one; tests use `TestSurface`). */
  readonly renderer: SurfaceRenderer;
  /** An existing runtime (tests, a module-level opener). Default: one created for this provider. */
  readonly runtime?: OverlayRuntime;
  /**
   * Partial `overlay.*` catalog override, the nearest layer: it wins over an `I18nProvider`
   * above (its `overlay` namespace and locale bundles), which wins over the English defaults.
   */
  readonly messages?: Partial<OverlayMessages>;
  /** Replaces the headless guard confirm body. */
  readonly confirmView?: ComponentType<GuardConfirmViewProps>;
  /** The app; every overlay opened below joins this provider's stack. */
  readonly children?: ReactNode;
}
/** Owns one stack and the root host; every overlay below it lives in that stack. */
export declare function OverlayProvider({ renderer, runtime: given, messages, confirmView, children }: OverlayProviderProps): import("react/jsx-runtime").JSX.Element;
/**
 * A render location for imperatively opened overlays. Overlays opened
 * through `useOverlayScope()` below it mount here, inside this subtree, so they
 * read its React context. Unmounting the scope settles its entries.
 */
export declare function OverlayScope({ children }: {
  /** The subtree whose scoped overlays mount here. */
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** What `useOverlayScope().open` takes: an `EntrySpec` without the driver (always `imperative`) plus a surface. */
export interface ScopeOpenSpec extends Omit<EntrySpec, "driver"> {
  readonly surface?: OverlaySurface;
  /** Renderer instructions beyond `surface` (`OverlaySurfaceOptions`). */
  readonly options?: OverlaySurfaceOptions;
}
/** The opener `useOverlayScope()` returns, bound to the nearest scope's host. */
export interface ScopeOpener {
  /**
   * Opens an entry rendered by the nearest scope's host. Defaults: parent = the
   * overlay this hook is called in (so a confirm from a dialog is its child),
   * opener = the element focused now. `render` is a component body (hooks
   * allowed); it reaches the controller with `useOverlay<R>()`.
   */
  open<R>(spec: ScopeOpenSpec, render: () => ReactNode): OverlayTicket<R>;
}
/** Opens overlays that render inside the nearest `OverlayScope` (so they see its context), else the provider root. */
export declare function useOverlayScope(): ScopeOpener;
export interface EntryViewProps {
  /** Id of the stack entry to draw. */
  readonly id: OverlayId;
  /** The entry's ticket, handed to the content so it can resolve or close it. */
  readonly ticket: OverlayTicket<unknown>;
  /** How the renderer presents the entry. */
  readonly surface: OverlaySurface;
  /**
   * Renderer instructions beyond `surface`; none when omitted.
   * @default `NO_SURFACE_OPTIONS`
   */
  readonly options?: OverlaySurfaceOptions;
  /** The entry left the stack (after its exit, or removed with an ancestor/scope). Must be stable. */
  readonly onSettled: () => void;
  /** The entry's content. */
  readonly children: ReactNode;
}
/** One entry drawn through the provider's renderer, with the lifecycle contract above. */
export declare function EntryView({ id, ticket, surface, options, onSettled, children }: EntryViewProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion