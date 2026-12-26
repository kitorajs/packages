import { NavItem, NavSection } from "../core/model.js";
import { NavTreeProps } from "../react/nav-tree.js";
import "../react/index.js";
import { NavRowOptions } from "./nav-row.js";
import { MouseEvent, ReactNode } from "react";
//#region src/ui/sidebar.d.ts
export interface SidebarProps {
  /** The top area (workspace switcher, search, primary action); centred in the rail. */
  readonly header?: ReactNode;
  /** A sticky area under the header that never scrolls away (S32): pinned items, usually a `SidebarNav` of the pinned sections. */
  readonly pinned?: ReactNode;
  /** The bottom area under a rule (user menu, customise menu). */
  readonly footer?: ReactNode;
  /** The scrolling body, usually a `SidebarNav`. */
  readonly children?: ReactNode;
  /** Extra classes for the panel's `nav` element. */
  readonly className?: string;
  /** Title of the phone sheet; default the provider's label. */
  readonly sheetTitle?: ReactNode;
}
/** The panel, rail or sheet for the current mode; see the file header. */
export declare function Sidebar(props: SidebarProps): import("react/jsx-runtime").JSX.Element;
/** The toggle button (S21, S105): collapses the panel on desktops, opens the sheet on phones and tablets. */
export declare function SidebarTrigger({ className, label: given }: {
  /** Extra classes for the button. */
  readonly className?: string;
  /** The button's accessible name; the provider's `messages.toggle` when omitted. */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The filter field (S65, S66): filters the nav as you type; Escape clears. In the rail it is an icon that opens the panel. */
export declare function SidebarSearch({ placeholder: given, shortcut, className }: {
  /** The field's placeholder and accessible name; the provider's `messages.search` when omitted. */
  readonly placeholder?: string;
  /**
   * A shortcut hint drawn at the end of the empty field; an empty string hides it.
   * @default "⌘K"
   */
  readonly shortcut?: string;
  /** Extra classes for the field. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The nav as an icon rail (S2, S78–S81): each section's top-level items, sections divided by a rule. */
export declare function NavRailList<T>({ nav, onNavigate, activeId: given }: {
  /** The nav whose top-level items the rail shows. */
  readonly nav: readonly NavSection<T>[];
  /** Called when a rail item is clicked, with the item and the click event; call `event.preventDefault()` to route yourself. */
  readonly onNavigate?: (item: NavItem<T>, event: MouseEvent<HTMLElement>) => void;
  /** The active item; matched from the provider's `location` when omitted. A nested active item marks its top-level ancestor. */
  readonly activeId?: string | null;
}): import("react/jsx-runtime").JSX.Element;
/** `SidebarNav` props: `NavTree`'s, minus `renderRow`, plus the row options. */
export type SidebarNavProps<T> = Omit<NavTreeProps<T>, "renderRow"> & {
  /** The create button on section headers and item rows (which ones: `createOnSections`, `createOn`), passed to each `NavRowView`. */
  readonly rowOptions?: NavRowOptions;
};
/** The nav for the current mode: tree rows in the panel and sheet, the icon rail when collapsed. */
export declare function SidebarNav<T>({ rowOptions, ...props }: SidebarNavProps<T>): import("react/jsx-runtime").JSX.Element;
/** A whole-nav loading skeleton (S71) for before the nav itself has loaded; a section that is reloading uses `status: "loading"` instead. */
export declare function NavSkeleton({ rows, sections, className }: {
  /**
   * Skeleton rows in all, spread over the sections.
   * @default 8
   */
  readonly rows?: number;
  /**
   * Section groups, each with a header bar in the panel.
   * @default 2
   */
  readonly sections?: number;
  /** Extra classes for the skeleton block. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion