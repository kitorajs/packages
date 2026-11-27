import { Band, HeaderPlacement, ShellLayout } from "../core/layout.js";
import { InspectorStore } from "../core/storage.js";
import { RenderShellLink } from "../react/link.js";
import "../react/index.js";
import { ReactNode } from "react";
import { ActiveRowStyle, SidebarProviderProps, SidebarSurface } from "@kitora/sidebar";
//#region src/ui/app-shell.d.ts
export interface ShellRootProps {
  /** Layout preset. @default "sidebar" */
  readonly layout?: ShellLayout;
  /** Header beside the sidebar (`content`) or across the full width (`full`). The top nav is always full. @default "content" */
  readonly headerPlacement?: HeaderPlacement;
  /** Whether the frame draws a rail (double layout); AppShell sets it from its `rail` slot. @default false */
  readonly withRail?: boolean;
  /** Whether the frame draws an inspector; AppShell sets it from its `inspector` slot. @default false */
  readonly withInspector?: boolean;
  /** Whether the frame draws a bottom nav on phones; AppShell sets it from its `bottomNav` slot. @default false */
  readonly withBottomNav?: boolean;
  /** Controlled inspector state; pair with `onInspectorOpenChange`. */
  readonly inspectorOpen?: boolean;
  /** Whether the inspector starts open when uncontrolled. @default false */
  readonly defaultInspectorOpen?: boolean;
  /** Called when the inspector opens or closes, with the new state. */
  readonly onInspectorOpenChange?: (open: boolean) => void;
  /** Controlled inspector width, px; pair with `onInspectorWidthChange`. Clamped to 240–640. */
  readonly inspectorWidth?: number;
  /** The inspector's start width when uncontrolled, px (clamped to 240–640). @default 320 */
  readonly defaultInspectorWidth?: number;
  /** Called when the inspector is resized, with the new width in px. */
  readonly onInspectorWidthChange?: (px: number) => void;
  /** Remember the inspector's open state and width (core `InspectorStore`; the dom layer has a Web Storage one). */
  readonly inspectorStore?: InspectorStore;
  /** Draws every shell link (breadcrumbs, top nav, page tabs, settings nav); default a plain `<a>`. */
  readonly renderLink?: RenderShellLink;
  /** The current location, for the sidebar's active row and the breadcrumbs. */
  readonly location?: string;
  /** Force a band (a phone preview frame); default from the viewport. */
  readonly band?: Band;
  /** Everything else the sidebar provider takes (persist, collapse, icons, label, shortcut). */
  readonly provider?: Omit<SidebarProviderProps, "children" | "location" | "band">;
  /** `Shell.Frame` and anything else that reads the shell. */
  readonly children: ReactNode;
}
/** Providers and state; renders no element of its own. */
declare function ShellRoot({ provider, location, band, layout, children, ...rest }: ShellRootProps): import("react/jsx-runtime").JSX.Element;
/** The frame's parts, for `classNames`. */
export type ShellFramePart = "root" | "content" | "main" | "inspector";
export interface ShellFrameProps {
  /** The sidebar (the sidebar kit's `<Sidebar>`). In the `top-nav` layout it is the phone and tablet drawer. */
  readonly sidebar?: ReactNode;
  /** The outer rail of the `double` layout (the sidebar kit's `AppRail`). */
  readonly rail?: ReactNode;
  /** The bar above the content (`ShellHeader` or `HeaderBar` parts). */
  readonly header?: ReactNode;
  /** The status bar under everything (`ShellStatusBar`). */
  readonly footer?: ReactNode;
  /** The right inspector's content (`ShellInspector` or `Inspector` parts). */
  readonly inspector?: ReactNode;
  /** The phone tab bar (`ShellBottomNav`); drawn only on phones, along the bottom of the shell. */
  readonly bottomNav?: ReactNode;
  /** Title of the inspector region and of its sheet off desktop. @default "Details" */
  readonly inspectorLabel?: string;
  /** Passed to the sidebar layout. */
  readonly sidebarShape?: "sidebar" | "floating" | "inset";
  /** The sidebar panel's surface (the sidebar kit's `surface`): `solid` (default) or `translucent`. */
  readonly sidebarSurface?: SidebarSurface;
  /** How the sidebar marks the active row (the sidebar kit's `activeRow`): `bar` (default), `fill` or `pill`. */
  readonly sidebarActiveRow?: ActiveRowStyle;
  /** The page. */
  readonly children: ReactNode;
  /** Extra classes on the frame. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<ShellFramePart, string>>;
}
/** The scrolling page region; a Tailwind container named `main`. Pads its end clear of a bottom nav when one is drawn. */
declare function ShellMain({ children, className }: {
  /** The page. */
  readonly children: ReactNode;
  /** Extra classes on the `<main>`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The markup: places each slot for the layout and band. Render inside `Shell.Root`. */
declare function ShellFrame({ sidebar, rail, header, footer, inspector, bottomNav, inspectorLabel, sidebarShape, sidebarSurface, sidebarActiveRow, children, className, classNames }: ShellFrameProps): import("react/jsx-runtime").JSX.Element;
/** The shell as compound parts: `Shell.Root` (providers and state) around `Shell.Frame` (markup), `Shell.Main` for a custom frame. */
export declare const Shell: {
  readonly Root: typeof ShellRoot;
  readonly Frame: typeof ShellFrame;
  readonly Main: typeof ShellMain;
};
export interface AppShellProps extends Omit<ShellRootProps, "withRail" | "withInspector" | "children">, ShellFrameProps {}
/** The preset: `Shell.Root` around `Shell.Frame`, with the rail and inspector flags read off the slots. */
export declare function AppShell({ sidebar, rail, header, footer, inspector, bottomNav, inspectorLabel, sidebarShape, sidebarSurface, sidebarActiveRow, children, className, classNames, ...root }: AppShellProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};