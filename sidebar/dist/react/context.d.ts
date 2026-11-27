import { Band, CollapseMode, SidebarSide } from "../core/vocabulary.js";
import { SidebarState, SidebarStore } from "../core/state.js";
import { SidebarStorage } from "../core/persist.js";
import { SidebarMessages } from "../core/messages.js";
import { BandBreakpoints } from "../dom/band.js";
import { ComponentType, ReactNode } from "react";
//#region src/react/context.d.ts
/** An icon component in the host's registry: lucide, heroicons or the host's own. */
export type SidebarIconComponent = ComponentType<{
  readonly className?: string;
  readonly "aria-hidden"?: boolean;
}>;
/** Persistence options: the storage and the key the snapshot lives under. */
export interface SidebarPersistOptions {
  readonly key: string;
  readonly storage: SidebarStorage;
}
export interface SidebarProviderProps {
  /** The sidebar layout and anything else that reads this sidebar's state. */
  readonly children?: ReactNode;
  /** The host's own store (shared with a router, a devtools panel); default one made from `defaultState` and `persist`. */
  readonly store?: SidebarStore;
  /** Starting state merged under the persisted snapshot. */
  readonly defaultState?: Partial<SidebarState>;
  /** Where the UI state is saved and loaded from; omit to keep it in memory only. */
  readonly persist?: SidebarPersistOptions;
  /**
   * What "collapsed" means (S2–S4).
   * @default "rail"
   */
  readonly collapse?: CollapseMode;
  /**
   * Which edge (S10).
   * @default "left"
   */
  readonly side?: SidebarSide;
  /** Icon rail width in px; default {@link RAIL_WIDTH_PX}, or {@link RAIL_LABELS_WIDTH_PX} for the `rail-labels` mode. */
  readonly railWidth?: number;
  /**
   * Band breakpoints (S86): Tailwind's `md` / `lg`, `{ tablet: 768, desktop: 1024 }`, unless given.
   * @default DEFAULT_BREAKPOINTS
   */
  readonly breakpoints?: BandBreakpoints;
  /** Force a band (tests, a phone preview frame); default from the viewport. */
  readonly band?: Band;
  /**
   * Icon registry for `{ name }` icons (icons are data in the core); none are registered unless given.
   * @default NO_ICONS
   */
  readonly icons?: Readonly<Record<string, SidebarIconComponent>>;
  /**
   * The current location, for active matching (S121); pass the router's pathname.
   * @default ""
   */
  readonly location?: string;
  /** Accessible name of the navigation landmark; default "Sidebar". */
  readonly label?: string;
  /**
   * The built-in ⌘B / Ctrl+B toggle (S94) for hosts without the
   * keyboard kit; off unless asked for, so two sidebars on one page never
   * both answer. A host on the keyboard kit binds `sidebar.toggle` instead.
   * @default false
   */
  readonly toggleShortcut?: boolean;
  /** Built-in strings and announcements, merged over the English defaults (S113). */
  readonly messages?: Partial<SidebarMessages>;
}
/** What the context holds; components use the hooks below, not this. */
export interface SidebarContextValue {
  readonly store: SidebarStore;
  readonly collapse: CollapseMode;
  readonly side: SidebarSide;
  readonly railWidth: number;
  readonly band: Band;
  readonly icons: Readonly<Record<string, SidebarIconComponent>>;
  readonly location: string;
  readonly label: string;
  /** DOM id of the panel, for the toggle's `aria-controls` (S105). */
  readonly panelId: string;
  readonly query: string;
  readonly setQuery: (query: string) => void;
  /** The item being renamed inline (S49), null when none; a menu's "Rename" sets it. */
  readonly renaming: string | null;
  readonly setRenaming: (id: string | null) => void;
  readonly messages: SidebarMessages;
  /** Says `text` in the sidebar's polite live region (S106). */
  readonly announce: (text: string) => void;
}
/** Provides one sidebar's state; see the file header. */
export declare function SidebarProvider({ children, store: given, defaultState, persist, collapse, side, railWidth: givenRailWidth, breakpoints, band: forcedBand, icons, location, label: givenLabel, toggleShortcut, messages: givenMessages }: SidebarProviderProps): import("react/jsx-runtime").JSX.Element;
/** The provider's value; throws outside a `SidebarProvider` (a setup error, never a runtime state). */
export declare function useSidebarContext(): SidebarContextValue;
/** A slice of the state; re-renders only when `select` returns a different value (`Object.is`). */
export declare function useSidebarSelector<R>(select: (state: SidebarState) => R): R;
/** The everyday API: the visible mode and the actions. */
export interface SidebarApi {
  /** The panel is collapsed on desktop (user state). */
  readonly collapsed: boolean;
  /** What is drawn now: `panel`, `rail`, `hidden` (offcanvas collapsed) or `sheet` (phone band). */
  readonly mode: "panel" | "rail" | "hidden" | "sheet";
  readonly band: Band;
  readonly mobileOpen: boolean;
  readonly width: number;
  readonly toggle: () => void;
  readonly setCollapsed: (collapsed: boolean) => void;
  readonly setMobileOpen: (open: boolean) => void;
  readonly setWidth: (width: number) => void;
  readonly panel: string | null;
  readonly setPanel: (panel: string | null) => void;
}
/** The visible mode for a band, collapse mode and collapsed flag (pure; exported for tests and custom layouts). */
export declare function visibleMode(band: Band, collapse: CollapseMode, collapsed: boolean): SidebarApi["mode"];
/** Forces the visible mode for its subtree (the ui layer's sheet, `SidebarLayout`'s overlay layer). */
export declare const SidebarModeOverride: import("react").Provider<"panel" | "rail" | "hidden" | "sheet" | null>;
/** What a part inside the sidebar should draw: `panel`, `rail`, `hidden` or `sheet`, honouring an override. */
export declare function useSidebarMode(): SidebarApi["mode"];
/** The mode forced on this subtree (the sheet and the overlay layer force `panel`), or null when none is. */
export declare function useForcedMode(): SidebarApi["mode"] | null;
/** This sidebar's state and actions (collapsed, mode, band, width, toggle and the rest); call it inside a `SidebarProvider`. */
export declare function useSidebar(): SidebarApi;
//#endregion