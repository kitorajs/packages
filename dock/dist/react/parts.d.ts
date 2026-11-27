import { DropZone, Side } from "../core/vocabulary.js";
import { GroupNode, PanelState } from "../core/types.js";
import { ZoneRect } from "../core/hit-test.js";
import { DockCommand } from "./panels.js";
import { ComponentType, ReactNode } from "react";
import { WindowChrome } from "@kitora/windows";
//#region src/react/parts.d.ts
/** What a custom tab body receives (DK24). The tab element itself (role, drag, keys) stays the dock's. */
export interface TabRenderProps {
  /** The tab's panel. */
  readonly panel: PanelState;
  /** The group the tab is in. */
  readonly group: GroupNode;
  /** Whether the tab is its group's visible one. */
  readonly isActive: boolean;
  /** The tab is showing its inline rename input (DK25); custom bodies can ignore it. */
  readonly isRenaming: boolean;
  /** Closes the panel (asks `beforeClose` first). */
  readonly close: () => void;
  /** Opens the tab's inline rename input (DK25). */
  readonly startRename: () => void;
}
/** Wraps a group's tab strip and renders the context menu for the tab that was right-clicked (DK26). */
export interface TabMenuProps {
  /** The tab strip to wrap. */
  readonly children: ReactNode;
  /** The commands for the right-clicked tab, in menu order. */
  readonly commands: readonly DockCommand[];
  /** Accessible name for the menu. */
  readonly label: string;
}
/** The overflow menu button (DK18): every tab of the group, the active one marked. */
export interface OverflowMenuProps {
  /** The group whose tabs the menu lists. */
  readonly group: GroupNode;
  /** The group's panels in tab order. */
  readonly panels: readonly PanelState[];
  /** Called when the user picks a tab, with its panel. */
  readonly onSelect: (panel: PanelState) => void;
  /** True while the strip actually overflows. */
  readonly overflowing: boolean;
}
/**
 * Rendered before a group's tabs, inside the strip (DK29's other end): a group label, a pin or a
 * drag handle. Default none. Tabster's coloured group-name chip is one.
 */
export interface GroupPrefixProps {
  /** The group the prefix sits in. */
  readonly group: GroupNode;
  /** The group's panels in tab order. */
  readonly panels: readonly PanelState[];
}
/** The group header's action area (DK29). */
export interface GroupActionsProps {
  /** The group the actions belong to. */
  readonly group: GroupNode;
  /** The commands available for the group (split, maximise, close all, ...). */
  readonly commands: readonly DockCommand[];
}
/** Shown by an empty dock (`group` null) or an empty `keepWhenEmpty` group (DK27). */
export interface WatermarkProps {
  /** The empty group, or null when the whole dock is empty. */
  readonly group: GroupNode | null;
}
/** Shown for a panel whose component is not registered (DK73): the user's tab survives a removed feature. */
export interface UnknownPanelProps {
  /** The panel whose `component` is not registered. */
  readonly panel: PanelState;
  /** Closes the placeholder panel. */
  readonly close: () => void;
}
/**
 * The drop overlay (DK33, DK34): the shaded rectangle a drop would fill, or a
 * thin insertion marker for a strip or a bar. The dock positions it (fixed,
 * in viewport px, in the overlay kit's `overlay` band, portaled to the body)
 * and the part only draws inside that box.
 */
export interface DropOverlayProps {
  /** The zone the drop would land in. */
  readonly zone: DropZone;
  /** The box to draw in, in viewport px. */
  readonly rect: ZoneRect;
}
/** Shown in place of a panel whose content threw while rendering (DK89). `retry` re-mounts it. */
export interface PanelErrorProps {
  /** The panel whose content threw. */
  readonly panel: PanelState;
  /** What the content threw. */
  readonly error: unknown;
  /** Re-mounts the panel's content. */
  readonly retry: () => void;
}
/** Shown while an async panel's code loads (DK90). */
export interface PanelPendingProps {
  /** The panel whose code is loading. */
  readonly panel: PanelState;
}
/** The inside of one activity-bar or border-bar button (DK48): an icon, or the title's first letter. */
export interface BorderTabProps {
  /** The view the button opens. */
  readonly panel: PanelState;
  /** The side of the border the button sits in. */
  readonly side: Side;
  /** Whether the view is the border's open one. */
  readonly isOpen: boolean;
  /** The registry's icon for the panel's component, when it has one. */
  readonly icon: ReactNode;
}
/**
 * The header of a border's open view (DK47, DK50): title plus pin / hide actions. On a top or bottom
 * border it sits in the bar's row beside the view tabs (`inline`), so it omits the title the tab already shows.
 */
export interface BorderHeaderProps {
  /** The open view. */
  readonly panel: PanelState;
  /** The side of the border. */
  readonly side: Side;
  /** Whether the header sits in the bar's row beside the view tabs (top and bottom borders), so it omits the title. */
  readonly inline: boolean;
  /** Whether the view is `unpinned` (overlays the content, DK50). */
  readonly unpinned: boolean;
  /** Switches the view between pinned and unpinned. */
  readonly togglePin: () => void;
  /** Collapses the border to its bar. */
  readonly hide: () => void;
}
/** The dock's replaceable presentation: menus, watermark, placeholders, tab body, drop overlay and float chrome; the ui layer's `DOCK_UI` is the styled set. */
export interface DockParts {
  readonly TabMenu: ComponentType<TabMenuProps>;
  readonly OverflowMenu: ComponentType<OverflowMenuProps> | null;
  readonly GroupActions: ComponentType<GroupActionsProps> | null;
  /** Before the tabs of every group (dockview's `prefixHeaderActionsComponent`); default none. */
  readonly GroupPrefix: ComponentType<GroupPrefixProps> | null;
  readonly Watermark: ComponentType<WatermarkProps>;
  readonly UnknownPanel: ComponentType<UnknownPanelProps>;
  /** Replaces the inside of every tab (DK24); default title + close glyph. */
  readonly renderTab: ((props: TabRenderProps) => ReactNode) | null;
  /** The close glyph inside a tab. */
  readonly closeIcon: ReactNode;
  readonly DropOverlay: ComponentType<DropOverlayProps>;
  readonly PanelError: ComponentType<PanelErrorProps>;
  readonly PanelPending: ComponentType<PanelPendingProps>;
  readonly BorderTab: ComponentType<BorderTabProps>;
  readonly BorderHeader: ComponentType<BorderHeaderProps>;
  /** The chrome of floating windows (DK55): a `@kitora/windows` chrome; default its headless one, `DOCK_UI` the neutral preset. */
  readonly floatChrome: WindowChrome;
}
/** The headless defaults: no menus, no group actions, text watermark and placeholder. */
export declare const HEADLESS_PARTS: DockParts;
//#endregion