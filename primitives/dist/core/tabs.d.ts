//#region src/core/tabs.d.ts
/** Where the newly selected tab lies relative to the previously selected one. */
export declare const TAB_ACTIVATION_DIRECTIONS: readonly ["left", "right", "up", "down", "none"];
/** One of `TAB_ACTIVATION_DIRECTIONS`. */
export type TabActivationDirection = (typeof TAB_ACTIVATION_DIRECTIONS)[number];
/** Which way the tab list runs. */
export type TabsOrientation = "horizontal" | "vertical";
/** The top left corner of a tab on screen (a DOM rect fits). */
export interface TabCorner {
  readonly left: number;
  readonly top: number;
}
/** What {@link tabActivationDirection} takes. */
export interface TabActivationInput {
  /** The value that was selected, `null` or `undefined` for none. */
  readonly from: unknown;
  /** The value that is selected now. */
  readonly to: unknown;
  /** Where each tab sits on screen, `null` while its element is not registered (a tab added and selected in one update). */
  readonly fromCorner: TabCorner | null;
  readonly toCorner: TabCorner | null;
  readonly orientation: TabsOrientation;
}
/**
 * The direction of a selection change: `left` / `right` along a horizontal list, `up` / `down` along a vertical one,
 * by where the two tabs sit on screen (so a reordered or RTL list reports what the user sees); `none` when nothing
 * was selected before or after, or the tabs share a position. A tab that is not on screen yet falls back to
 * comparing the two values when both are numbers or both are strings.
 */
export declare function tabActivationDirection({ from, to, fromCorner, toCorner, orientation }: TabActivationInput): TabActivationDirection;
/** A registered tab, as selection sees it. */
export interface TabSummary<V = unknown> {
  readonly value: V;
  readonly disabled: boolean;
}
/** What {@link tabSelectionFallback} takes besides the tabs. */
export interface TabFallbackOptions<V> {
  /** The value selected now. */
  readonly value: V | null;
  /** The parent owns the value: it is never replaced here. */
  readonly controlled: boolean;
  /** The caller passed a `defaultValue`; then a disabled tab named by it stays selected. */
  readonly explicitDefault: boolean;
  readonly defaultValue: V | null;
}
/**
 * The selection to switch to when the selected tab is disabled or has been removed: the first enabled tab in
 * document order, or `null` when every tab is disabled. Returns `undefined` for "keep the selection": nothing is
 * registered yet, the value is controlled, a selection of `null` stays `null`, a disabled tab the caller named in
 * `defaultValue` stays selected, or the replacement is the selection already.
 */
export declare function tabSelectionFallback<V>(tabs: readonly TabSummary<V>[], { value, controlled, explicitDefault, defaultValue }: TabFallbackOptions<V>): {
  readonly value: V | null;
} | undefined;
/** A box on screen: its top left corner and its size as drawn (a scaled ancestor makes this differ from the CSS size). */
export interface DrawnBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/** What {@link activeTabBox} takes. */
export interface ActiveTabBoxInput {
  /** The active tab and the tab list, as drawn on screen. */
  readonly tab: DrawnBox;
  readonly list: DrawnBox;
  /** The CSS (untransformed) size of each. */
  readonly tabSize: {
    readonly width: number;
    readonly height: number;
  };
  readonly listSize: {
    readonly width: number;
    readonly height: number;
  };
  /** The list's scroll offsets, border widths and scrollable size. */
  readonly listScroll: {
    readonly left: number;
    readonly top: number;
    readonly clientLeft: number;
    readonly clientTop: number;
    readonly width: number;
    readonly height: number;
  };
  /** The tab's offset inside its offset parent, the answer when the list is drawn at zero scale. */
  readonly tabOffset: {
    readonly left: number;
    readonly top: number;
  };
}
/** Where the active tab sits inside the tab list, in the list's own CSS pixels. */
export interface ActiveTabBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}
/**
 * The active tab's position inside the list for the indicator: its distance from each edge of the list's
 * scrollable area and its size, undone for any scale an ancestor applies (a scaled dialog) and counting how far
 * the list has scrolled.
 */
export declare function activeTabBox({ tab, list, tabSize, listSize, listScroll, tabOffset }: ActiveTabBoxInput): ActiveTabBox;
/** Whether the indicator has a size worth showing (not before the layout has settled). */
export declare function isIndicatorVisible(box: Pick<ActiveTabBox, "width" | "height">): boolean;
/** What {@link shouldActivateOnFocus} takes. */
export interface FocusActivationInput {
  /** The list activates a tab as it receives focus (automatic activation); false is manual activation. */
  readonly activateOnFocus: boolean;
  /** A pointer is down on the tab. */
  readonly pressing: boolean;
  /** That pointer's button is the main one (or there is no button, as with touch). */
  readonly mainButton: boolean;
}
/**
 * Whether focus on a tab selects it. Automatic activation selects on keyboard focus, touch focus and focus from the
 * main mouse button; a press with another button focuses without selecting.
 */
export declare function shouldActivateOnFocus({ activateOnFocus, pressing, mainButton }: FocusActivationInput): boolean;
//#endregion