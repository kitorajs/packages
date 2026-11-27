//#region src/core/state.d.ts
/** Default expanded width, px (between Linear's 220 and ClickUp's 280). */
export declare const DEFAULT_WIDTH_PX = 260;
/** Narrowest expanded width a drag may leave, px. */
export declare const MIN_WIDTH_PX = 200;
/** Widest expanded width, px. */
export declare const MAX_WIDTH_PX = 480;
/** Icon rail width, px (Slack's and VS Code's rails are 48–72). */
export declare const RAIL_WIDTH_PX = 56;
/** Mini rail with tiny labels under the icons, px (Material's navigation rail, S3). */
export declare const RAIL_LABELS_WIDTH_PX = 72;
/** Recents kept (S33). */
export declare const RECENTS_MAX = 8;
export interface SidebarState {
  /** The desktop panel is collapsed (to the rail or hidden, per the collapse mode). */
  readonly collapsed: boolean;
  /** The phone sheet is open (separate from `collapsed`, S24). */
  readonly mobileOpen: boolean;
  /** Expanded width in px. */
  readonly width: number;
  /** Item ids whose children show. */
  readonly expanded: readonly string[];
  /** Section ids the user collapsed. */
  readonly collapsedSections: readonly string[];
  /** Section ids showing all items past their limit. */
  readonly showAll: readonly string[];
  /** Section ids the user hid (S131). */
  readonly hiddenSections: readonly string[];
  /** The view a double sidebar's rail selects (S82); null = the default. */
  readonly panel: string | null;
  /** Most recently visited item ids, newest first (S33). */
  readonly recents: readonly string[];
}
/** The state a fresh sidebar starts from: expanded at the default width, nothing open, hidden or recent. */
export declare const INITIAL_SIDEBAR_STATE: SidebarState;
/** An action `reduceSidebar` applies to the sidebar state, dispatched through the store. */
export type SidebarAction = {
  readonly type: "toggle";
} | {
  readonly type: "set-collapsed";
  readonly collapsed: boolean;
} | {
  readonly type: "set-mobile-open";
  readonly open: boolean;
} | {
  readonly type: "set-width";
  readonly width: number;
} | {
  readonly type: "toggle-node";
  readonly id: string;
  readonly open?: boolean;
} | {
  readonly type: "expand-many";
  readonly ids: readonly string[];
} | {
  readonly type: "collapse-all";
} | {
  readonly type: "toggle-section";
  readonly id: string;
  readonly open?: boolean;
} | {
  readonly type: "toggle-show-all";
  readonly id: string;
} | {
  readonly type: "set-section-hidden";
  readonly id: string;
  readonly hidden: boolean;
} | {
  readonly type: "set-panel";
  readonly panel: string | null;
} | {
  readonly type: "visit";
  readonly id: string;
} | {
  readonly type: "replace";
  readonly state: SidebarState;
};
/** `id` moved to the front of `list`, capped at `max` (S33). */
export declare function pushRecent(list: readonly string[], id: string, max?: number): readonly string[];
/** Clamps a width to the expanded limits. */
export declare function clampWidth(width: number, min?: number, max?: number): number;
/** The pure transition; unchanged state comes back as the same object. */
export declare function reduceSidebar(state: SidebarState, action: SidebarAction): SidebarState;
/** A minimal external store over `reduceSidebar`. */
export interface SidebarStore {
  getState(): SidebarState;
  dispatch(action: SidebarAction): void;
  /** Called after every change; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
}
/** A store starting at `initial`; `onChange` sees every new state (persistence hooks in here). */
export declare function createSidebarStore(initial?: SidebarState, onChange?: (state: SidebarState, action: SidebarAction) => void): SidebarStore;
//#endregion