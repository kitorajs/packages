import { CollapsedCrumbs, Crumb, CrumbSource } from "../core/breadcrumbs.js";
import { ShellShortcut, ShortcutBinder } from "../core/shortcut.js";
//#region src/react/parts.d.ts
/** Open or closed, as the `data-state` the styled parts and host CSS key on. */
export type OpenState = "open" | "closed";
/** Props for the nav toggle button, from {@link useMenuButton}; spread them on a `<button>`. */
export interface MenuButtonProps {
  /** Always `button`, so it never submits a form. */
  readonly type: "button";
  /** Toggles the sidebar panel or the drawer. */
  readonly onClick: () => void;
  /** The button's accessible name. */
  readonly "aria-label": string;
  /** Whether the nav it controls is open. */
  readonly "aria-expanded": boolean;
  /** The sidebar panel's id on desktops; undefined elsewhere. */
  readonly "aria-controls": string | undefined;
  /** Marks the button for styling and tests. */
  readonly "data-shell-menu-button": "";
  /** Whether the nav is open or closed, for CSS. */
  readonly "data-state": OpenState;
}
/** The nav toggle: the sidebar panel on desktops, the drawer elsewhere (and in the top-nav layout off desktop). */
export declare function useMenuButton(): {
  readonly props: MenuButtonProps;
  readonly open: boolean;
  readonly desktop: boolean;
};
/** Props for the inspector toggle button, from {@link useInspectorToggle}; spread them on a `<button>`. */
export interface InspectorToggleProps {
  /** Always `button`, so it never submits a form. */
  readonly type: "button";
  /** Opens or closes the inspector. */
  readonly onClick: () => void;
  /** The button's accessible name. */
  readonly "aria-label": string;
  /** Whether the inspector is open. */
  readonly "aria-pressed": boolean;
  /** The inspector region's id; undefined while a sheet inspector is closed (it is not in the DOM). */
  readonly "aria-controls": string | undefined;
  /** Marks the button for styling and tests. */
  readonly "data-shell-inspector-toggle": "";
  /** Whether the inspector is open or closed, for CSS. */
  readonly "data-state": OpenState;
}
/** The inspector toggle's props, or null when the shell has no inspector. */
export declare function useInspectorToggle(label?: string): InspectorToggleProps | null;
/** What the search trigger opens, and the chord that also opens it. */
export interface SearchTriggerOptions {
  /** Called when the trigger is clicked or its chord pressed: open the search. */
  readonly onOpen: () => void;
  /** The chord that also opens it; null binds nothing, `true` binds Mod+K. @default null */
  readonly shortcut?: ShellShortcut | boolean | null;
  /** Where the chord is bound; default the keyboard kit (the host's provider, else a private engine). */
  readonly binder?: ShortcutBinder;
  /** The accessible name when the trigger is icon-only. @default "Search" */
  readonly label?: string;
}
/** Props for the search trigger button, from {@link useSearchTrigger}; spread them on a `<button>`. */
export interface SearchTriggerProps {
  /** Always `button`, so it never submits a form. */
  readonly type: "button";
  /** Opens the search. */
  readonly onClick: () => void;
  /** The accessible name, set only when the trigger is icon-only (phones). */
  readonly "aria-label": string | undefined;
  /** The bound chord in ARIA form (`Meta+K Control+K`), when there is one. */
  readonly "aria-keyshortcuts": string | undefined;
  /** Marks the button for styling and tests. */
  readonly "data-shell-search": "";
  /** Present when the trigger is icon-only (phones). */
  readonly "data-compact": "" | undefined;
}
/** The search trigger: icon-only (`compact`) on phones, the chord bound while mounted. */
export declare function useSearchTrigger({ onOpen, shortcut, binder, label }: SearchTriggerOptions): {
  readonly props: SearchTriggerProps;
  readonly compact: boolean;
  readonly shortcut: ShellShortcut | null;
};
/** Where the breadcrumb trail comes from, and how many steps show before it folds. */
export interface CrumbsOptions {
  /** The trail itself; or pass `source` to derive it from the location. */
  readonly items?: readonly Crumb[];
  /** Derives the trail from the location, when `items` is not given. */
  readonly source?: CrumbSource;
  /** The location to derive the trail for; default the shell's location. */
  readonly location?: string;
  /** Visible steps before the middle folds; phones always show one. @default 4 */
  readonly max?: number;
}
/** The trail to draw, already collapsed for the band. */
export declare function useCrumbs({ items, source, location, max }: CrumbsOptions): CollapsedCrumbs & {
  readonly items: readonly Crumb[];
  readonly current: Crumb | undefined;
};
//#endregion