import { Side } from "../core/vocabulary.js";
import { JsonObject, NodeId, PanelId } from "../core/types.js";
import { PanelProps } from "./panels.js";
import "./parts.js";
import { Component, ComponentType, ReactNode } from "react";
//#region src/react/lifecycle.d.ts
/** Where a panel sits: a group, or a border. */
export type PanelLocation = {
  readonly type: "group";
  readonly group: NodeId;
} | {
  readonly type: "border";
  readonly side: Side;
};
/** Every panel event type (DK88). */
export declare const PANEL_EVENT_TYPES: readonly ["shown", "hidden", "active", "inactive", "resized", "moved"];
/** A panel event type, one of `PANEL_EVENT_TYPES`. */
export type PanelEventType = (typeof PANEL_EVENT_TYPES)[number];
/** One panel event (DK88). */
export type PanelEvent = {
  readonly type: "shown" | "hidden" | "active" | "inactive";
  readonly panel: PanelId;
} | {
  readonly type: "resized";
  readonly panel: PanelId;
  readonly width: number;
  readonly height: number;
} | {
  readonly type: "moved";
  readonly panel: PanelId;
  readonly from: PanelLocation;
  readonly to: PanelLocation;
};
/** Called with each panel event. */
export type PanelEventListener = (event: PanelEvent) => void;
/** Calls `listener` for each event of the panel this content renders in (DK88). The latest listener is used; it never re-subscribes. */
export declare function usePanelEvent(listener: PanelEventListener): void;
/**
 * An async panel (DK90): the component's code loads on first mount, and the
 * dock shows the `PanelPending` part until it arrives. Use it as a registry
 * entry's `component`: `{ component: lazyPanel(() => import("./chart")) }`.
 */
export declare function lazyPanel<P extends JsonObject>(load: () => Promise<{
  readonly default: ComponentType<PanelProps<P>>;
}>): (props: PanelProps<P>) => ReactNode;
//#endregion