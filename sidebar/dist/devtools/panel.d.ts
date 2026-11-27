import { NavSection } from "../core/model.js";
import { SidebarStorage } from "../core/persist.js";
//#region src/devtools/panel.d.ts
/** Marks the panel (and only the devtools module contains it, which the size check uses). */
export declare const SIDEBAR_DEVTOOLS_ATTR = "data-sidebar-devtools";
export interface SidebarDevtoolsProps<T> {
  /** The nav, for the active match; omit to skip that row. */
  readonly nav?: readonly NavSection<T>[];
  /** The persistence the provider uses, to show what is stored and how it parses. */
  readonly persist?: {
    readonly key: string;
    readonly storage: SidebarStorage;
  };
  /** Extra classes for the panel. */
  readonly className?: string;
}
/** The devtools panel for the nearest `SidebarProvider`; see the file header. */
export declare function SidebarDevtools<T>({ nav, persist, className }: SidebarDevtoolsProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion