import { NavBadge, NavItem, NavRow, NavSection } from "../core/model.js";
import { MatchRange } from "../core/filter.js";
import { MoveRules, NavMove } from "../core/moves.js";
import { MouseEvent, ReactNode } from "react";
//#region src/react/nav-tree.d.ts
/** Px per depth level: the row indent and the drag offset that changes depth by one. */
export declare const NAV_INDENT_PX = 14;
/** Marks controls inside a row (hover actions, the toggle) so a click on them neither navigates nor toggles the row. */
export declare const NAV_CONTROL_ATTR = "data-nav-control";
/** Marks the expand toggle inside a row. */
export declare const NAV_TOGGLE_ATTR = "data-nav-toggle";
/** Marks the row's link (the stretched anchor Enter clicks). */
export declare const NAV_LINK_ATTR = "data-nav-link";
/** Marks the element a row's context menu listens on (Shift+F10 dispatches there). */
export declare const NAV_MENU_TRIGGER_ATTR = "data-nav-menu-trigger";
/** A row's absolute index in the flat row list (stable under virtualisation; the roving source reads it). */
export declare const NAV_INDEX_ATTR = "data-nav-index";
/** Space above a section header, px: part of the header row, so the virtualiser's heights match what the ui draws. */
export declare const SECTION_GAP_PX = 8;
/** Row count above which `NavTree` virtualises by default (S74). */
export declare const VIRTUALIZE_THRESHOLD = 300;
/** Rows rendered beyond each edge of the viewport while virtualised. */
export declare const VIRTUAL_OVERSCAN = 8;
/**
 * The middle share of an item row that nests a dropped item into it when `NavTree`'s `insideBand` is `true`: 0.25 on
 * each side of the row's middle, so the middle half nests and the top and bottom quarters place before and after.
 */
export declare const NAV_INSIDE_BAND = 0.25;
/** One entry of an item's or a section's menu (hover "…" and right-click share it, S47, S48). */
export interface NavAction {
  readonly id: string;
  readonly label: string;
  /** A name in the provider's icon registry. */
  readonly icon?: string;
  readonly shortcut?: string;
  readonly danger?: boolean;
  readonly disabled?: boolean;
  /** Draw a separator above this entry. */
  readonly separatorBefore?: boolean;
  readonly onSelect: () => void;
}
/** Props for the row's link; `renderLink` turns them into the host router's link. */
export interface NavLinkProps {
  /** The item's href. */
  readonly href: string;
  /** Classes for the anchor, from the row renderer. */
  readonly className?: string;
  /** The link's content (label, icon, badge). */
  readonly children: ReactNode;
  /** Always -1: the tree's roving focus owns the tab stop, not the link. */
  readonly tabIndex: -1;
  /** Marks the row's link, so Enter on the row clicks it. */
  readonly "data-nav-link": "";
  /** `_blank` for an external item. */
  readonly target?: "_blank";
  /** Set with `target` so an external page gets no opener or referrer. */
  readonly rel?: "noreferrer noopener";
  /** `page` on the active item's link. */
  readonly "aria-current"?: "page";
  /** Called when the link is clicked, with the click event; runs the tree's `onNavigate` and keeps clicks on row controls from navigating. */
  readonly onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}
/** Everything `renderRow` needs besides the row. */
export interface NavRowState {
  /** Whether the row is the active item (it matches the location or `activeId`). */
  readonly active: boolean;
  /** Whether the row's children show. */
  readonly expanded: boolean;
  /** Whether the row has children (or lazy children to load), so it draws an expand toggle. */
  readonly hasChildren: boolean;
  /** The section holding this row has nested items: rows reserve the chevron slot. */
  readonly nested: boolean;
  /** The badge to draw: the item's own, or its subtree's roll-up while it is collapsed (S80). */
  readonly badge: NavBadge | undefined;
  /** Matched label spans while filtering (S66). */
  readonly ranges: readonly MatchRange[];
  /** Whether a filter query is active, so collapsed rows may show to reveal matches. */
  readonly filtering: boolean;
  /** Whether this row is being dragged. */
  readonly isDragging: boolean;
  /** Whether this row shows the inline rename field. */
  readonly renaming: boolean;
  /** Px per depth level; multiply by the row's depth for its inset. */
  readonly indent: number;
  /** The row's menu entries (hover "…" and right-click), from `itemActions` or `sectionActions`. */
  readonly actions: readonly NavAction[];
  /** Opens or closes the row's children, or its section. */
  readonly toggle: () => void;
  /** Shows the inline rename field; does nothing without the tree's `onRename`. */
  readonly startRename: () => void;
  /** Commits a rename; an empty or unchanged label cancels (edge case: never an empty name). */
  readonly commitRename: (label: string) => void;
  /** Leaves the rename field without changing the label. */
  readonly cancelRename: () => void;
  /** Renders the link for an item with an href (through `renderLink`). */
  readonly link: (props: {
    readonly className?: string;
    readonly children: ReactNode;
  }) => ReactNode;
}
export interface NavTreeProps<T> {
  /** The sections and items to show, as the host's data. */
  readonly nav: readonly NavSection<T>[];
  /** Accepting moves turns drag reorder and Alt+Arrow on (S35–S38, S98); the new nav plus the move that made it. */
  readonly onNavChange?: (next: readonly NavSection<T>[], move: NavMove) => void;
  /** Which moves a drag or Alt+Arrow may make (locked items, allowed parents); without it every move is allowed. */
  readonly rules?: MoveRules<T>;
  /** Called on activation (click or Enter); call `event.preventDefault()` to handle navigation yourself (a client router, a demo). */
  readonly onNavigate?: (item: NavItem<T>, event: MouseEvent<HTMLElement> | globalThis.KeyboardEvent) => void;
  /** Inline rename (S49); without it F2 and the rename action are off. */
  readonly onRename?: (item: NavItem<T>, label: string) => void;
  /** A failed section's Retry (S73): reload it and pass the new nav. */
  readonly onRetry?: (section: NavSection<T>) => void;
  /** An empty section's call to action (S72, the section's `emptyAction`). */
  readonly onEmptyAction?: (section: NavSection<T>) => void;
  /** Virtualise (S74): true always, false never, a number = past that many rows; default {@link VIRTUALIZE_THRESHOLD}. */
  readonly virtualize?: boolean | number;
  /** Row heights for the virtualiser, px; default `--sb-row-h` per row and {@link SECTION_GAP_PX} more for a section header. */
  readonly rowHeight?: (row: NavRow<T>, base: number) => number;
  /** A lazy item was opened (S28): load its children and pass the new nav. */
  readonly onLoadChildren?: (item: NavItem<T>) => void;
  /** Called for each item to build its menu (hover "…" and right-click), with the item. */
  readonly itemActions?: (item: NavItem<T>) => readonly NavAction[];
  /** Called for each section header to build its menu, with the section. */
  readonly sectionActions?: (section: NavSection<T>) => readonly NavAction[];
  /** Extra filter, e.g. unreads only (S68). */
  readonly predicate?: (item: NavItem<T>) => boolean;
  /** The active item; default matched from the provider's `location` (S121). */
  readonly activeId?: string | null;
  /** Draws one row (an item, a section header, a skeleton or error row) from the row and its state; the ui layer's `NavRowView` is the stock one. */
  readonly renderRow: (row: NavRow<T>, state: NavRowState) => ReactNode;
  /** Turns link props into the host router's link; default a plain `<a>`. */
  readonly renderLink?: (props: NavLinkProps) => ReactNode;
  /** Px per depth level: the row inset and the drag offset that changes depth by one; {@link NAV_INDENT_PX} unless given. */
  readonly indent?: number;
  /**
   * Drop onto an item row to nest (S136): a drag released over the middle of an item row makes the dragged items its
   * last children (its first when it is open), whatever the horizontal offset; the row shows an "into" ring
   * (`data-nav-drop-into`) instead of the drop line. The top and bottom of the row still place before and after it,
   * with the depth from the horizontal offset as without it. `true` = {@link NAV_INSIDE_BAND} (the middle half nests);
   * a number from 0 to 0.5 is the share on each side of the row's middle (0.5 = the whole row nests). A nest the move
   * rules refuse (`rules`, a non-nestable section, `maxDepth`) falls back to before or after, by the half the pointer
   * is in. Off by default: drag right to nest, as before.
   * @default false
   */
  readonly insideBand?: boolean | number;
  /** Extra classes for the tree element. */
  readonly className?: string;
  /** Accessible name of the tree; default the provider's label. */
  readonly label?: string;
}
/** The rows `NavTree` renders for `nav` and the current state (exported for custom renderers and tests). */
export declare function useNavRows<T>(nav: readonly NavSection<T>[], predicate?: (item: NavItem<T>) => boolean): {
  rows: NavRow<T>[];
  ranges: ReadonlyMap<string, readonly MatchRange[]>;
  filtering: boolean;
  count: number;
};
/** The headless nav tree; see the file header. */
export declare function NavTree<T>(props: NavTreeProps<T>): ReactNode;
//#endregion