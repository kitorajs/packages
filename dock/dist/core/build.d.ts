import { Orientation, Side, TabPosition } from "./vocabulary.js";
import { DockLayout, NodeId, PaneConstraints, PanelId, PanelInit } from "./types.js";
//#region src/core/build.d.ts
/** A group in a layout spec: its panels in tab order, which one is active, and its pane settings. */
export interface GroupSpec extends PaneConstraints {
  readonly id?: NodeId;
  /** Fraction of the parent split; children without one share what is left equally. */
  readonly size?: number;
  readonly panels: readonly PanelInit[];
  /** Default: the first panel. */
  readonly active?: PanelId;
  readonly locked?: boolean;
  readonly keepWhenEmpty?: boolean;
  readonly tabPosition?: TabPosition;
  readonly collapsed?: boolean;
}
/** A split in a layout spec. */
export interface SplitSpec extends PaneConstraints {
  readonly id?: NodeId;
  readonly size?: number;
  readonly orientation: Orientation;
  readonly children: readonly LayoutSpec[];
  readonly collapsed?: boolean;
}
/** A node of a layout spec for `createLayout`: a split or a group. */
export type LayoutSpec = SplitSpec | GroupSpec;
/** A border in a layout spec (DK47): its views in bar order, which one is open (null: collapsed), and the open size. */
export interface BorderSpec {
  readonly panels: readonly PanelInit[];
  /** Default: the first view; null starts collapsed. */
  readonly open?: PanelId | null;
  /** Default `DEFAULT_BORDER_PX`. */
  readonly sizePx?: number;
}
/** Everything around the main tree. */
export interface LayoutExtras {
  readonly borders?: { readonly [S in Side]?: BorderSpec; };
}
/**
 * Builds a normalised `DockLayout` from a nested spec (or null for an empty
 * dock). Panel ids must be unique across the whole spec; a repeated id keeps
 * its first occurrence.
 */
export declare function createLayout(spec: LayoutSpec | null, extras?: LayoutExtras): DockLayout;
//#endregion