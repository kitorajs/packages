import { Side } from "./vocabulary.js";
import { DockAction, DockLayout, FloatBounds, GroupNode, NodeId, PanelId, SplitNode } from "./types.js";
//#region src/core/reduce.d.ts
/** Size of a border's open view when the border is created by a drop, px (VS Code's side bar default is about this). */
export declare const DEFAULT_BORDER_PX = 240;
/** Where a new float opens when no bounds are given, dock-relative px; each further float cascades by `FLOAT_CASCADE_PX`. */
export declare const DEFAULT_FLOAT_BOUNDS: FloatBounds;
/** An empty layout: no nodes, no panels; the dock shows its watermark (DK27). */
export declare function emptyLayout(): DockLayout;
/** The float whose tree holds node `id` (a group or split), or null when it sits in the main tree or nowhere. */
export declare function floatOf(layout: Pick<DockLayout, "nodes" | "floats">, id: NodeId): string | null;
/** The split holding `id` as a child, or null for the root or an unknown id. */
export declare function parentOf(layout: Pick<DockLayout, "nodes">, id: NodeId): SplitNode | null;
/** The group holding panel `panel`, or null. */
export declare function groupOf(layout: Pick<DockLayout, "nodes">, panel: PanelId): GroupNode | null;
/** The side of the border holding panel `panel`, or null. */
export declare function borderOf(layout: Pick<DockLayout, "borders">, panel: PanelId): Side | null;
/**
 * Applies `action` to `layout` (DK119). Pure, never throws on a well-formed
 * action, normalises the result (DK133) and returns `layout` itself when
 * nothing changed (DK134).
 */
export declare function reduce(layout: DockLayout, action: DockAction): DockLayout;
/** Normalises a layout built by hand (or restored) without applying an action. */
export declare function normalize(layout: DockLayout): DockLayout;
//#endregion