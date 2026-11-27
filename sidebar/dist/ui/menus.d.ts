import { Presence } from "../core/vocabulary.js";
import { NavIcon, NavSection } from "../core/model.js";
import { NavAction } from "../react/nav-tree.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/menus.d.ts
/** One workspace in the switcher. */
export interface WorkspaceOption {
  readonly id: string;
  readonly name: string;
  readonly icon: NavIcon;
  /** A second line ("Free plan · 12 members"). */
  readonly detail?: string;
  readonly shortcut?: string;
}
export interface WorkspaceSwitcherProps {
  /** The workspaces the menu lists. */
  readonly workspaces: readonly WorkspaceOption[];
  /** Id of the workspace shown on the trigger and checked in the menu; the first workspace when no id matches. */
  readonly current: string;
  /** Called when a workspace is picked in the menu, with its id. */
  readonly onSelect: (id: string) => void;
  /**
   * Workspace actions under the list (settings, invite, create).
   * @default []
   */
  readonly actions?: readonly NavAction[];
  /** Extra controls after the name in the panel (the sidebar toggle, a compose button). */
  readonly trailing?: ReactNode;
}
/** The workspace switcher (S61); see the file header. */
export declare function WorkspaceSwitcher({ workspaces, current, onSelect, actions, trailing }: WorkspaceSwitcherProps): import("react/jsx-runtime").JSX.Element | null;
export interface UserMenuProps {
  /** The person's name, on the trigger and at the top of the menu. */
  readonly name: string;
  /** The person's email, under the name in the menu. */
  readonly email?: string;
  /** The avatar: an image, an initials tile or a registry icon. */
  readonly avatar: NavIcon;
  /** A presence dot on the avatar; none when omitted. */
  readonly presence?: Presence;
  /** A status line ("In a meeting"). */
  readonly status?: string;
  /**
   * The menu's entries under the name (profile, settings, sign out).
   * @default []
   */
  readonly actions?: readonly NavAction[];
}
/** The user and account menu (S62). */
export declare function UserMenu({ name, email, avatar, presence, status, actions }: UserMenuProps): import("react/jsx-runtime").JSX.Element;
/** A primary action (S64): "New task", "Compose"; an icon button in the rail. */
export declare function PrimaryAction({ label, icon, onClick, shortcut }: {
  /** The button's text, and its accessible name in the rail. */
  readonly label: string;
  /** The icon before the label, alone in the rail. */
  readonly icon: NavIcon;
  /** Called when the button is clicked. */
  readonly onClick: () => void;
  /** A shortcut hint drawn at the end ("C"); hidden in the rail. */
  readonly shortcut?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface CustomiseSidebarMenuProps {
  /** The nav whose labelled sections the user may show or hide. */
  readonly nav: readonly NavSection<unknown>[];
  /**
   * Ids of sections that must stay (Home, Inbox); listed checked and disabled.
   * @default []
   */
  readonly locked?: readonly string[];
  /** Extra classes for the menu trigger. */
  readonly className?: string;
}
/**
 * "Customise sidebar" (S131): a menu of the nav's labelled sections, each a
 * checkbox that shows or hides it. Hidden sections live in the sidebar state
 * (`hiddenSections`), so the choice persists with the rest of the snapshot and
 * every layout (panel, rail, sheet) honours it.
 */
export declare function CustomiseSidebarMenu({ nav, locked, className }: CustomiseSidebarMenuProps): import("react/jsx-runtime").JSX.Element;
//#endregion