import { ActiveRowStyle, Presentation, SidebarShape, SidebarSurface } from "../core/vocabulary.js";
import { CSSProperties, ReactNode } from "react";
//#region src/react/layout.d.ts
/** Width of the invisible strip on the edge that starts a hover-peek, px. */
export declare const PEEK_ZONE_PX = 8;
/** How far a swipe from the edge must travel inward before it opens the phone sheet, px (S85). */
export declare const EDGE_SWIPE_OPEN_PX = 40;
/** Width of the edge strip that starts a swipe, px (wide enough for a thumb, narrow enough to leave the content's own gestures alone). */
export declare const EDGE_SWIPE_ZONE_PX = 16;
/** What the overlay layer offers the sidebar inside it: closing it after a navigation. */
interface OverlayApi {
  readonly close: () => void;
}
/** The overlay layer around this subtree (S7, S8), or null outside it; `SidebarNav` closes it after navigating. */
export declare function useSidebarOverlay(): OverlayApi | null;
/** How the sidebar under a layout looks (its `surface` and `activeRow`), for the parts that draw it. */
export interface SidebarAppearance {
  readonly surface: SidebarSurface;
  readonly activeRow: ActiveRowStyle;
}
/** The nearest layout's surface and active-row style; the defaults outside one. Context, not CSS, so a nested layout, the portaled phone sheet and the rail each follow their own layout. */
export declare function useSidebarAppearance(): SidebarAppearance;
export interface SidebarLayoutProps {
  /** The sidebar (usually the ui layer's `<Sidebar>`). */
  readonly sidebar: ReactNode;
  /** The main content. */
  readonly children: ReactNode;
  /** A rail outside the resizable panel: the double sidebar's workspace or activity rail (S9, S13). */
  readonly rail?: ReactNode;
  /** A second, independent panel on the other edge (S11): a fixed-width inspector or the VS Code secondary sidebar. */
  readonly aside?: ReactNode;
  /**
   * Width of `aside`, px.
   * @default 280
   */
  readonly asideWidth?: number;
  /** A bar across the whole layout above the sidebar and content (S12: the sidebar sits under a top bar); without it the sidebar is full height. */
  readonly topBar?: ReactNode;
  /**
   * Panel look (S5, S6).
   * @default "sidebar"
   */
  readonly shape?: SidebarShape;
  /**
   * The panel's surface: `translucent` lets what is behind the layout show through, blurred.
   * @default "solid"
   */
  readonly surface?: SidebarSurface;
  /**
   * How the active row is marked: `bar` (a tinted fill and a full-height accent bar), `fill` (the fill alone) or `pill` (a neutral fill and a short accent pill).
   * @default "bar"
   */
  readonly activeRow?: ActiveRowStyle;
  /**
   * How the open panel meets the content on desktops (S7).
   * @default "push"
   */
  readonly presentation?: Presentation;
  /**
   * Whether a hidden sidebar slides in while the pointer rests on its edge (S8).
   * @default false
   */
  readonly peek?: boolean;
  /**
   * Whether, on phones and tablets, a swipe inward from the sidebar's edge opens the sheet (S85, opt-in).
   * @default false
   */
  readonly edgeSwipe?: boolean;
  /**
   * The content's F6 region name (`data-kb-region`, S95, S108); null leaves the host's own regions alone.
   * @default "main"
   */
  readonly contentRegion?: string | null;
  /**
   * The content region's label in the F6 order and the skip links.
   * @default "Main content"
   */
  readonly contentLabel?: string;
  /**
   * Narrowest width a drag leaves the open panel at, px; dragging below half of it snaps the panel to the rail.
   * @default 200
   */
  readonly minWidth?: number;
  /**
   * Widest width a drag may give the panel, px.
   * @default 480
   */
  readonly maxWidth?: number;
  /** Extra classes for the layout's outer element. */
  readonly className?: string;
  /** Inline styles for the layout's outer element. */
  readonly style?: CSSProperties;
}
/** The page frame that puts a sidebar beside the content on a resizable split, with an optional rail, top bar and second panel; goes inside a `SidebarProvider`. */
export declare function SidebarLayout({ sidebar, children, rail, aside, asideWidth, topBar, shape, surface, activeRow, presentation, peek, edgeSwipe, contentRegion, contentLabel, minWidth, maxWidth, className, style }: SidebarLayoutProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};