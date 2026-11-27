//#region src/core/layout.d.ts
/** Responsive bands, the sidebar kit's set: a sheet on phones, the rail on tablets, the panel on desktops. */
export declare const SHELL_BANDS: readonly ["phone", "tablet", "desktop"];
/** A responsive band, one of {@link SHELL_BANDS}. */
export type Band = (typeof SHELL_BANDS)[number];
/**
 * The layout presets:
 * - `sidebar`: one sidebar beside the content (Linear, Vercel).
 * - `double`: an app or workspace rail outside the sidebar (Slack, Discord, VS Code).
 * - `top-nav`: no sidebar on desktops, the nav runs across the header (GitHub, Stripe docs).
 * The settings preset is `SettingsLayout`, a section nav inside the content of any of these.
 */
export declare const SHELL_LAYOUTS: readonly ["sidebar", "double", "top-nav"];
/** A layout preset, one of {@link SHELL_LAYOUTS}. */
export type ShellLayout = (typeof SHELL_LAYOUTS)[number];
/** Where the header sits: beside the sidebar (`content`, the default) or across the full width above it (`full`). */
export declare const HEADER_PLACEMENTS: readonly ["content", "full"];
/** Where the header sits, one of {@link HEADER_PLACEMENTS}. */
export type HeaderPlacement = (typeof HEADER_PLACEMENTS)[number];
/** How the inspector is drawn: a resizable pane beside the content, or a sheet over it. */
export declare const INSPECTOR_MODES: readonly ["split", "sheet"];
/** How the inspector is drawn, one of {@link INSPECTOR_MODES}. */
export type InspectorMode = (typeof INSPECTOR_MODES)[number];
/** What {@link resolveRegions} decides from: the layout, the band and which optional parts the host passed. */
export interface ShellRegionInput {
  /** The layout preset. */
  readonly layout: ShellLayout;
  /** The current responsive band. */
  readonly band: Band;
  /** Where the header sits. */
  readonly headerPlacement: HeaderPlacement;
  /** Whether the host passed a rail (used by the `double` layout). */
  readonly hasRail: boolean;
  /** Whether the host passed an inspector. */
  readonly hasInspector: boolean;
  /** The host passed a bottom nav (a phone tab bar). @default false */
  readonly hasBottomNav?: boolean;
}
/** The regions the shell renders; see {@link resolveRegions}. */
export interface ShellRegions {
  /** The sidebar is laid out beside the content (it still becomes a sheet off desktop; the sidebar kit decides that). */
  readonly sidebar: boolean;
  /** The rail of a double sidebar; desktops only, a phone sheet has no room for two columns. */
  readonly rail: boolean;
  /** The horizontal nav in the header (top-nav layout on desktops). */
  readonly topNav: boolean;
  /** The menu button that opens the nav: the sidebar toggle, or the drawer for a top nav off desktop. */
  readonly menuButton: boolean;
  /** The nav lives only in a drawer (top-nav layout off desktop). */
  readonly drawer: boolean;
  /** The header spans the full width above the sidebar. */
  readonly fullHeader: boolean;
  /** How an open inspector is drawn, or null when the shell has none. */
  readonly inspector: InspectorMode | null;
  /** The bottom nav (a tab bar fixed to the bottom, the main region padded above it): phones only, where the sidebar is a drawer. */
  readonly bottomNav: boolean;
}
/** The regions for `input`; pure. */
export declare function resolveRegions({ layout, band, headerPlacement, hasRail, hasInspector, hasBottomNav }: ShellRegionInput): ShellRegions;
/** Inspector width bounds and default, px. 280 fits a property list; 640 stops it eating the page. */
export declare const INSPECTOR_MIN_PX = 240;
/** The widest the inspector can be, px. */
export declare const INSPECTOR_MAX_PX = 640;
/** The inspector's width before the user resizes it, px. */
export declare const INSPECTOR_DEFAULT_PX = 320;
/** `px` rounded and clamped to the inspector bounds (a stored width from a wider monitor, a NaN from bad storage). */
export declare function clampInspectorWidth(px: number, min?: number, max?: number): number;
//#endregion