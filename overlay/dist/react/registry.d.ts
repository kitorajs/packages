import { OverlaySurface } from "../core/vocabulary.js";
import { OverlayId } from "../core/ids.js";
import { OverlayTicket } from "../core/stack.js";
import "../core/index.js";
import { OverlaySurfaceOptions } from "./surface.js";
import { ReactNode } from "react";
//#region src/react/registry.d.ts
/** One imperatively opened entry as a host draws it. */
export interface HostItem {
  readonly id: OverlayId;
  /** The opener's ticket; the body resolves through it via `useOverlay()`. */
  readonly ticket: OverlayTicket<unknown>;
  readonly surface: OverlaySurface;
  /** Renderer instructions beyond `surface` (presentation, anchor); default none. */
  readonly options?: OverlaySurfaceOptions;
  /** Called as a component body, so it may use hooks. */
  readonly render: () => ReactNode;
}
/** The entries one host draws, as an external store for `useSyncExternalStore`. */
export interface HostRegistry {
  add(item: HostItem): void;
  /** No-op for an unknown id (the host calls it once per settled entry). */
  remove(id: OverlayId): void;
  /** Immutable; identity changes only on add/remove. */
  items(): readonly HostItem[];
  subscribe(listener: () => void): () => void;
}
/** Creates an empty registry; one per provider root and one per `OverlayScope`, never module-level. */
export declare function createHostRegistry(): HostRegistry;
//#endregion