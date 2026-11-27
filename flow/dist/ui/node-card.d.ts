import { FlowPort } from "../core/model.js";
import { ReactNode } from "react";
//#region src/ui/node-card.d.ts
/** Card header height and per-row height, in px; `rowPorts` positions ports with the same numbers. */
export declare const CARD_HEADER = 34;
/** Height of one port row in a `NodeCard`, in px. */
export declare const CARD_ROW = 22;
/** Run states a `NodeCard` can show as a coloured dot. */
export declare const NODE_STATUSES: readonly ["idle", "running", "ok", "warn", "error"];
/** One of `NODE_STATUSES`. */
export type NodeStatus = (typeof NODE_STATUSES)[number];
/** A port as `rowPorts` takes it: no side or offset, those are computed. */
export interface RowPortSpec {
  readonly id: string;
  readonly label?: string;
  readonly dataType?: string;
  readonly max?: number;
}
/**
 * Ports for a card with one row per port: inputs on the left, outputs on the right,
 * row i at CARD_HEADER + i × CARD_ROW. Returns the ports and the node height to set.
 */
export declare function rowPorts(inputs: readonly RowPortSpec[], outputs: readonly RowPortSpec[]): {
  readonly ports: FlowPort[];
  readonly height: number;
};
export interface NodeCardProps {
  /** Header title. */
  readonly title: string;
  /** Smaller muted line under the title. */
  readonly subtitle?: string;
  /** Icon shown in a tile at the start of the header. */
  readonly icon?: ReactNode;
  /** Classes for the icon tile, e.g. `bg-violet-500/15 text-violet-600`. */
  readonly accent?: string;
  /** Whether the card shows as selected (primary border and ring). */
  readonly selected?: boolean;
  /** Run state shown as a coloured dot at the end of the header. */
  readonly status?: NodeStatus;
  /** Shown under the header; rows with port labels when `ports` is set. */
  readonly ports?: readonly FlowPort[];
  /** Content after the header and port rows. */
  readonly children?: ReactNode;
  /** Classes for the card root. */
  readonly className?: string;
  /** Classes per part of the card, merged after its own. */
  readonly classNames?: Partial<Record<NodeCardPart, string>>;
  /** Replaces the right end of the header (default: the status dot), e.g. a menu button. */
  readonly trailing?: ReactNode;
  /** Draws one port row's content; default: the input label left, the output label right. */
  readonly renderRow?: (row: {
    readonly index: number;
    readonly input?: FlowPort;
    readonly output?: FlowPort;
  }) => ReactNode;
}
/** Every styled piece of a `NodeCard`, for `classNames`. */
export declare const NODE_CARD_PARTS: readonly ["header", "icon", "title", "subtitle", "status", "rows", "row"];
/** One of `NODE_CARD_PARTS`. */
export type NodeCardPart = (typeof NODE_CARD_PARTS)[number];
/** A styled node body for `renderNode`: icon, title, subtitle, status and one labelled row per port, lined up with the port dots. */
export declare function NodeCard({ title, subtitle, icon, accent, selected, status, ports, children, className, classNames, trailing, renderRow }: NodeCardProps): import("react/jsx-runtime").JSX.Element;
//#endregion