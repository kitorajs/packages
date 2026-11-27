import { NavBadge, NavIcon } from "../core/model.js";
import { ReactNode } from "react";
//#region src/ui/rail.d.ts
/** One rail entry. */
export interface AppRailItem {
  readonly id: string;
  readonly label: string;
  readonly icon: NavIcon;
  readonly badge?: NavBadge;
  /** Draw in the bottom group (settings, accounts). */
  readonly bottom?: boolean;
}
export interface AppRailProps {
  /** The rail's entries; those with `bottom` go in the bottom group. */
  readonly items: readonly AppRailItem[];
  /** Accessible name of the rail. */
  readonly label: string;
  /** The selected id; default the sidebar's `panel`. */
  readonly value?: string | null;
  /** Called when an item is selected, with its id, after the rail has set the sidebar's `panel`. */
  readonly onSelect?: (id: string) => void;
  /**
   * Whether selecting the active item again toggles the panel (VS Code).
   * @default false
   */
  readonly togglePanel?: boolean;
  /**
   * Look: `tiles` (Slack and Discord: rounded tiles, a pill on the edge) or `icons` (VS Code: plain icons, a bar on the edge).
   * @default "tiles"
   */
  readonly variant?: "tiles" | "icons";
  /** Content above the items (a home button) or below them (an add button). */
  readonly top?: ReactNode;
  /** Content below the items, such as an add button; see `top`. */
  readonly bottom?: ReactNode;
  /** Extra classes for the rail. */
  readonly className?: string;
}
/** The double sidebar's outer rail; see the file header. */
export declare function AppRail({ items, label, value, onSelect, togglePanel, variant, top, bottom, className }: AppRailProps): import("react/jsx-runtime").JSX.Element;
//#endregion