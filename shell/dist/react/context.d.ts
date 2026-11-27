import { Band, ShellLayout, ShellRegions } from "../core/layout.js";
//#region src/react/context.d.ts
/** What the enclosing shell shares with its parts: the layout, band, resolved regions and inspector state. */
export interface ShellContextValue {
  /** The layout preset. */
  readonly layout: ShellLayout;
  /** The current responsive band. */
  readonly band: Band;
  /** The regions drawn for this layout and band. */
  readonly regions: ShellRegions;
  /** The current location (the sidebar provider's), for breadcrumbs and the top nav. */
  readonly location: string;
  /** Whether the inspector is open. */
  readonly inspectorOpen: boolean;
  /** Opens or closes the inspector. */
  readonly setInspectorOpen: (open: boolean) => void;
  /** The inspector's width, px (already clamped). */
  readonly inspectorWidth: number;
  /** Sets the inspector's width, px (clamped to the bounds). */
  readonly setInspectorWidth: (px: number) => void;
  /** DOM id of the inspector region, for a toggle's `aria-controls`. */
  readonly inspectorId: string;
}
/** The shell's React context; `AppShell` provides it, read it with {@link useShell} or {@link useOptionalShell}. */
export declare const ShellContext: import("react").Context<ShellContextValue | null>;
/** The enclosing shell; throws outside `AppShell`, where a header part has nothing to drive. */
export declare function useShell(): ShellContextValue;
/** The enclosing shell or null, for parts that also work standalone (breadcrumbs, the page header). */
export declare function useOptionalShell(): ShellContextValue | null;
//#endregion