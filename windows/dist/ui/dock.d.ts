import { ReactNode } from "react";
//#region src/ui/dock.d.ts
/** One app in the dock. */
export interface DockApp {
  /** Matches `app` on the windows it owns. */
  readonly id: string;
  readonly label: string;
  readonly icon: ReactNode;
  /** Opens a new window of the app; called when none is open. */
  readonly launch: () => void;
}
/** Largest extra scale under the pointer, and how far (px) the magnification reaches either side. */
export declare const DOCK_MAGNIFY = 0.55;
/** How far (px) the dock's magnification reaches either side of the pointer. */
export declare const DOCK_MAGNIFY_RANGE_PX = 130;
/** The magnification of an icon `distance` px from the pointer: a cosine bump, 1 at the edge of the range. */
export declare function dockScale(distance: number, magnify?: number, range?: number): number;
export interface DesktopDockProps {
  /** The apps pinned to the dock, in display order; clicking one focuses its window or launches it. */
  readonly apps: readonly DockApp[];
  /**
   * Whether icons under the pointer magnify.
   * @default true
   */
  readonly magnify?: boolean;
  /** Class name for the dock element. */
  readonly className?: string;
}
/** The dock. Render it inside `<Desktop>` (it is absolutely positioned at the bottom centre). */
export declare function DesktopDock({ apps, magnify, className }: DesktopDockProps): import("react/jsx-runtime").JSX.Element;
//#endregion