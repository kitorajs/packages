import { DotTone, MatchMode, Presence, SectionSort, SectionStatus } from "./vocabulary.js";
//#region src/core/model.d.ts
/**
 * An item's icon, as data. `name` is looked up in the host's icon registry
 * (the react layer's `icons` prop); `emoji` draws the character; `initials`
 * draws a coloured tile (workspaces, teams, spaces); `src` is an image (an
 * avatar, a favicon). Absent: no icon (a leaf in a deep tree).
 */
export type NavIcon = {
  readonly name: string;
  readonly color?: string;
} | {
  readonly emoji: string;
} | {
  readonly initials: string;
  readonly color?: string;
} | {
  readonly src: string;
  readonly alt?: string;
};
/**
 * What an item's badge says (S43–S45). Fields combine: Slack shows a bold
 * label (`unread`) and a mention pill (`mentions`) at once. `count` is a plain
 * count (Inbox 3, a list's open tasks); `mentions` is the urgent count drawn in
 * the accent colour; `dot` is a status dot; `text` is a short label ("New").
 */
export interface NavBadge {
  readonly count?: number;
  readonly mentions?: number;
  readonly unread?: boolean;
  readonly dot?: DotTone;
  readonly text?: string;
}
/** How an item's href matches the location (S121); default `prefix` for items with children, `exact` for leaves. */
export type NavMatch = MatchMode | {
  readonly pattern: string;
} | ((pathname: string) => boolean);
/** One navigable item. `T` is the host's own payload, carried untouched. */
export interface NavItem<T = unknown> {
  readonly id: string;
  readonly label: string;
  readonly href?: string;
  readonly match?: NavMatch;
  readonly icon?: NavIcon;
  /** Accent colour of the item (a space, a label); drawn as the icon tint or a dot. */
  readonly color?: string;
  readonly badge?: NavBadge;
  readonly presence?: Presence;
  /** A second line under the label (S55). */
  readonly description?: string;
  /** Keyboard shortcut hint shown on the row, in the keyboard kit's notation ("G I"). */
  readonly shortcut?: string;
  /** Opens in a new tab and shows the external marker (S58). */
  readonly external?: boolean;
  readonly disabled?: boolean;
  /** Drawn quieter (a muted channel, an archived list) but still navigable (S56). */
  readonly muted?: boolean;
  readonly favorite?: boolean;
  /** Children in order; an empty array is "has no children". */
  readonly children?: readonly NavItem<T>[];
  /** Children exist but are not loaded yet (S28): the row shows a toggle and the host loads them on expand. */
  readonly lazy?: boolean;
  readonly data?: T;
}
/** A section: a header and its items (S29–S32, S41). */
export interface NavSection<T = unknown> {
  readonly id: string;
  /** Empty for a headless section (the top block of Home / Inbox links). */
  readonly label: string;
  readonly items: readonly NavItem<T>[];
  /** The header toggles the section open and closed (S30); default true for labelled sections. */
  readonly collapsible?: boolean;
  /** Show at most this many items with a "Show more" row (S41). */
  readonly limit?: number;
  /** Items may be dragged within and into this section (S35, S37); default true. */
  readonly sortable?: boolean;
  /** Items may nest under other items in this section (S38); default true. */
  readonly nestable?: boolean;
  /** Shown when the section has no items (S72). */
  readonly empty?: string;
  /** Label of the empty state's call to action ("Add a channel"); the tree's `onEmptyAction` runs it (S72). */
  readonly emptyAction?: string;
  /** `loading` draws skeleton rows, `error` an error row with Retry (S71, S73); default `ready`. */
  readonly status?: SectionStatus;
  /** The error row's text while `status` is `error`. */
  readonly error?: string;
  /** Skeleton rows while loading; default {@link DEFAULT_SKELETON_ROWS}. */
  readonly skeletonRows?: number;
  /** Order of the top-level items (S69); default `custom` (the data's order, which drag edits). A sorted section takes no drops. */
  readonly sort?: SectionSort;
  /** Drawn in the sidebar's sticky pinned area instead of the scrolling body (S32); see `splitPinned`. */
  readonly pinned?: boolean;
}
/** Skeleton rows a loading section shows when it does not say (three reads as "a list", more as noise). */
export declare const DEFAULT_SKELETON_ROWS = 3;
/** One rendered row of a flattened nav. */
export type NavRow<T = unknown> = {
  readonly kind: "section";
  readonly id: string;
  readonly depth: 0;
  readonly section: NavSection<T>;
  readonly collapsed: boolean;
  readonly hiddenCount: number;
} | {
  readonly kind: "item";
  readonly id: string;
  readonly depth: number;
  readonly item: NavItem<T>;
  readonly sectionId: string;
  /** null for a section's top-level item. */
  readonly parentId: string | null;
  /** Position among its siblings, and their count (for `aria-posinset` / `aria-setsize`). */
  readonly index: number;
  readonly siblings: number;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
} | {
  readonly kind: "more";
  readonly id: string;
  readonly depth: 1;
  readonly sectionId: string;
  readonly hidden: number;
  readonly showingAll: boolean;
} | {
  readonly kind: "empty";
  readonly id: string;
  readonly depth: 1;
  readonly sectionId: string;
  readonly text: string;
  readonly action?: string;
} |
/** A skeleton row: a loading section's (depth 1) or a lazy item's while its children load (S28, one level below it). */
{
  readonly kind: "loading";
  readonly id: string;
  readonly depth: number;
  readonly sectionId: string;
  readonly index: number;
} | {
  readonly kind: "error";
  readonly id: string;
  readonly depth: 1;
  readonly sectionId: string;
  readonly text: string;
};
/** Identity helper with inference: `defineNav([...])` keeps the literal shape and checks it. */
export declare function defineNav<T = unknown>(sections: readonly NavSection<T>[]): readonly NavSection<T>[];
/** True when the item has children to show or load. */
export declare function hasChildren(item: NavItem<unknown>): boolean;
/** Calls `visit` for every item in pre-order with its section, parent and depth (1 for a section's top-level item). */
export declare function walkNav<T>(sections: readonly NavSection<T>[], visit: (item: NavItem<T>, at: {
  readonly section: NavSection<T>;
  readonly parent: NavItem<T> | null;
  readonly depth: number;
}) => void): void;
/** The item with `id`, or null. */
export declare function findItem<T>(sections: readonly NavSection<T>[], id: string): NavItem<T> | null;
/** The section that holds item `id` (or is `id`), or null. */
export declare function sectionOf<T>(sections: readonly NavSection<T>[], id: string): NavSection<T> | null;
/** The ids of `id`'s ancestor items, outermost first (sections not included); empty for a top-level item or an unknown id. */
export declare function ancestorIds<T>(sections: readonly NavSection<T>[], id: string): readonly string[];
/** What `flattenNav` reads besides the nav. */
export interface FlattenOptions {
  /** True when item `id` shows its children. */
  readonly isExpanded: (id: string) => boolean;
  /** True when section `id` is collapsed (its header shows, its items do not). */
  readonly isSectionCollapsed?: (id: string) => boolean;
  /** True when section `id` shows all its items past its `limit`. */
  readonly isShowingAll?: (id: string) => boolean;
  /** Sections the user hid (S131). */
  readonly isSectionHidden?: (id: string) => boolean;
  /** Most recently visited ids, newest first, for `sort: "recent"` sections (the store's `recents`). */
  readonly recents?: readonly string[];
}
/** `items` in the order `sort` asks for (S69); the same array for `custom`. Items never visited sort after visited ones, by label. */
export declare function sortItems<T>(items: readonly NavItem<T>[], sort: SectionSort | undefined, recents?: readonly string[]): readonly NavItem<T>[];
/**
 * The rows of `sections` in display order: a header per labelled section, its
 * visible items in pre-order, a "Show more" row past the section's limit, and
 * an empty row for an empty section that has `empty` text.
 */
export declare function flattenNav<T>(sections: readonly NavSection<T>[], options: FlattenOptions): NavRow<T>[];
/** Every item id with children, in pre-order (for "expand all"). */
export declare function parentIds<T>(sections: readonly NavSection<T>[]): readonly string[];
/** Every favourite item, in nav order (S31): the source of a Favourites section when favourites are a flag. */
export declare function favoriteItems<T>(sections: readonly NavSection<T>[]): readonly NavItem<T>[];
/** A copy of the nav with `update` applied to item `id` (rename, toggle favourite, new badge); unchanged when the id is unknown. */
export declare function updateItem<T>(sections: readonly NavSection<T>[], id: string, update: (item: NavItem<T>) => NavItem<T>): readonly NavSection<T>[];
/** The nav split into its pinned sections (S32, drawn in the sticky area above the scrolling body) and the rest, order kept. */
export declare function splitPinned<T>(sections: readonly NavSection<T>[]): {
  readonly pinned: readonly NavSection<T>[];
  readonly rest: readonly NavSection<T>[];
};
//#endregion