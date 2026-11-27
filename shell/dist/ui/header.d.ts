import { ShellShortcut, ShortcutBinder } from "../core/shortcut.js";
import { RenderShellLink } from "../react/link.js";
import "../react/index.js";
import { MouseEvent, ReactNode } from "react";
import { NavItem } from "@kitora/sidebar";
//#region src/ui/header.d.ts
/** Extra classes on the ui kit's ghost `icon-sm` Button for the header's icon buttons: muted until hovered, lit while their popup is open or the toggle is pressed. */
export declare const HEADER_ICON_BUTTON = "text-muted-foreground hover:bg-accent hover:text-foreground data-popup-open:bg-accent data-popup-open:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground [&_svg:not([class*='size-'])]:size-4";
interface PartProps {
  /** The part's content. */
  readonly children?: ReactNode;
  /** Extra classes on the part. */
  readonly className?: string;
}
/** The header bar itself: a `<header>` row that holds the start, center and end parts. */
declare function HeaderRoot({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** Takes the free space; long breadcrumbs truncate here. */
declare function HeaderStart({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** Keeps its own width beside the trailing actions (the search field). */
declare function HeaderCenter({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The trailing actions, kept at their own width (notifications, the inspector toggle, the user menu). */
declare function HeaderEnd({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The sidebar toggle on desktops; on phones (and in the top-nav layout off desktop) it opens the nav drawer. */
export declare function ShellMenuButton({ className, icon }: {
  /** Extra classes on the button. */
  readonly className?: string;
  /** Replaces the panel or menu icon. */
  readonly icon?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The header bar's compound parts. */
export declare const HeaderBar: {
  readonly Root: typeof HeaderRoot;
  readonly Start: typeof HeaderStart;
  readonly Center: typeof HeaderCenter;
  readonly End: typeof HeaderEnd;
  readonly MenuButton: typeof ShellMenuButton;
};
/** The parts of `ShellHeader` that `classNames` can style. */
export type ShellHeaderPart = "root" | "start" | "center" | "end" | "menuButton";
export interface ShellHeaderProps {
  /** After the menu button: breadcrumbs, a title, a logo. */
  readonly start?: ReactNode;
  /** Before the trailing actions: usually `ShellSearch`. */
  readonly center?: ReactNode;
  /** Trailing actions: notifications, the inspector toggle, the user menu. */
  readonly end?: ReactNode;
  /** Whether to hide the built-in menu button (a host that draws its own). @default false */
  readonly hideMenuButton?: boolean;
  /** Extra classes on the bar. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<ShellHeaderPart, string>>;
}
/** The preset bar: the menu button when the layout needs one, then the start, center and end slots. */
export declare function ShellHeader({ start, center, end, hideMenuButton, className, classNames }: ShellHeaderProps): import("react/jsx-runtime").JSX.Element;
/** The parts of `ShellSearch` that `classNames` can style. */
export type ShellSearchPart = "root" | "icon" | "placeholder" | "hint";
export interface ShellSearchProps {
  /** Opens the host's search or command palette. */
  readonly onOpen: () => void;
  /** The text in the field; without its trailing ellipsis it is also the icon button's accessible name on phones. @default "Search…" */
  readonly placeholder?: string;
  /** Shortcut hint drawn in the field; empty hides it. @default "⌘K" */
  readonly hint?: string;
  /** A chord that also opens it: `true` for Mod+K, or your own; `false` binds none. @default false */
  readonly shortcut?: boolean | ShellShortcut;
  /** Where the chord is bound; default the keyboard kit (the host's provider, else a private engine). */
  readonly binder?: ShortcutBinder;
  /** Replaces the magnifier. */
  readonly icon?: ReactNode;
  /** Extra classes on the trigger. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<ShellSearchPart, string>>;
}
/** A search field look-alike that opens the palette; an icon button on phones. */
export declare function ShellSearch({ onOpen, placeholder, hint, shortcut, binder, icon, className, classNames }: ShellSearchProps): import("react/jsx-runtime").JSX.Element;
export interface TopNavProps<T> {
  /** The links; the active one comes from the sidebar kit's matcher against the shell's location. */
  readonly items: readonly NavItem<T>[];
  /** Called when a link is clicked, with its item and the click event. */
  readonly onNavigate?: (item: NavItem<T>, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws each link; default the shell's renderer (a plain `<a>`). */
  readonly renderLink?: RenderShellLink;
  /** The nav landmark's accessible name. @default "Main" */
  readonly label?: string;
  /** Extra classes on the nav. */
  readonly className?: string;
  /** Extra classes on the nav (`root`) and on each link. @default {} */
  readonly classNames?: Partial<Record<"root" | "link", string>>;
}
/** The top-nav layout's links (desktop only; off desktop the same nav lives in the drawer). */
export declare function TopNav<T>({ items, onNavigate, renderLink, label, className, classNames }: TopNavProps<T>): import("react/jsx-runtime").JSX.Element | null;
export interface ShellNotificationsProps {
  /** Unread count drawn on the bell; 0 hides the badge. */
  readonly count: number;
  /** The panel's content (a list, a `NotificationCenter` body, an empty state). */
  readonly children: ReactNode;
  /** The bell's accessible name (the unread count is added to it) and the popover's name. @default "Notifications" */
  readonly label?: string;
  /** Controlled popover state. */
  readonly open?: boolean;
  /** Whether the popover starts open when uncontrolled. @default false */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** The badge text for a count (`formatBadgeCount` caps it at "99+"). Empty string hides the badge. @default `formatBadgeCount` */
  readonly formatCount?: (count: number) => string;
  /** Replaces the bell. */
  readonly icon?: ReactNode;
  /** Extra classes on the bell button. */
  readonly className?: string;
  /** Extra classes on the bell button, its badge and the popover content. @default {} */
  readonly classNames?: Partial<Record<"trigger" | "badge" | "content", string>>;
}
/** The notifications slot: a bell with an unread badge that opens a popover holding `children`. */
export declare function ShellNotifications({ count, children, label, open, defaultOpen, onOpenChange, formatCount, icon, className, classNames }: ShellNotificationsProps): import("react/jsx-runtime").JSX.Element;
/** One entry of the user menu. */
export interface ShellMenuAction {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly shortcut?: string;
  readonly destructive?: boolean;
  /** Starts a new group with a separator above it. */
  readonly separatorBefore?: boolean;
  readonly onSelect?: () => void;
}
export interface ShellUserMenuProps {
  /** The user's name, shown at the top of the menu and used for the initials and the button's accessible name. */
  readonly name: string;
  /** The user's email, shown under the name. */
  readonly email?: string;
  /** Image URL; initials from `name` otherwise. */
  readonly avatarUrl?: string;
  /** The menu's entries, in order. */
  readonly actions: readonly ShellMenuAction[];
  /** Controlled menu state. */
  readonly open?: boolean;
  /** Whether the menu starts open when uncontrolled. @default false */
  readonly defaultOpen?: boolean;
  /** Called when the menu opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Draws the avatar (a presence dot, an org logo); default the image or initials. */
  readonly renderAvatar?: (user: {
    readonly name: string;
    readonly avatarUrl: string | undefined;
    readonly initials: string;
  }) => ReactNode;
  /** Extra classes on the avatar button. */
  readonly className?: string;
  /** Extra classes on the avatar button, the avatar, the menu content and each item. @default {} */
  readonly classNames?: Partial<Record<"trigger" | "avatar" | "content" | "item", string>>;
}
/** The account menu in the header: an avatar button and a menu of account actions. */
export declare function ShellUserMenu({ name, email, avatarUrl, actions, open, defaultOpen, onOpenChange, renderAvatar, className, classNames }: ShellUserMenuProps): import("react/jsx-runtime").JSX.Element;
/** Opens and closes the inspector; hidden when the shell has none. */
export declare function ShellInspectorToggle({ label, icon, className }: {
  /** The button's accessible name. @default "Details" */
  readonly label?: string;
  /** Replaces the panel icon. */
  readonly icon?: ReactNode;
  /** Extra classes on the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export {};