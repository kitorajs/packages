import * as React from "react";
//#region src/truncate.d.ts
/** How many lines `TruncatedText` keeps, 1 to 6. */
export type TruncatedLines = 1 | 2 | 3 | 4 | 5 | 6;
/**
 * The controls whose keyboard focus (or pointer rest) opens the tooltip of a cut text inside them. A roving item (a tree
 * row, an option, a menu item) has `tabindex="-1"` until it is current and is still focused by the arrow keys, so any
 * `tabindex` counts.
 */
export declare const TRUNCATED_TEXT_FOCUS_HOST = "a[href],button,summary,[tabindex],[role=\"treeitem\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"columnheader\"],[role=\"gridcell\"]";
/**
 * How a `TruncatedText` knows it is cut. `observe`: it measures itself on mount and again on every resize or text
 * change (a resize and a mutation observer each), so `data-truncated`, `onTruncatedChange` and a cut text's own tab stop
 * are always current. `rest`: no observer; it is measured only when the pointer rests on it (or on its row) or its
 * control gets keyboard focus, for lists with many rows.
 */
export type TruncationMeasure = "observe" | "rest";
/** App or region defaults for `TruncatedText` (`UIDefaultsProvider truncatedText`). */
export interface TruncatedTextDefaults {
  /** How texts inside measure themselves; a long list sets `"rest"` around its rows. @default "observe" */
  readonly measure?: TruncationMeasure;
}
export interface TruncatedTextProps<E extends HTMLElement = HTMLElement> extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "content"> {
  /** The drawn element (merged with the text's own measuring ref). */
  readonly ref?: React.Ref<E>;
  /** The text. */
  readonly children: React.ReactNode;
  /** How many lines show before the rest is cut: 1 cuts with an ellipsis on one line, 2 to 6 clamp. @default 1 */
  readonly lines?: TruncatedLines;
  /** Show Kitora's tooltip with the whole text while it is cut. @default true */
  readonly tooltip?: boolean;
  /** What the tooltip shows. @default the children */
  readonly content?: React.ReactNode;
  /** The tooltip's side. @default "top" */
  readonly side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /** The tooltip's alignment along that side. @default "start" */
  readonly align?: "start" | "center" | "end";
  /**
   * A cut text outside any control becomes focusable (`tabIndex` 0) so a keyboard user can open the tooltip; `false`
   * never does, `"auto"` only when it is cut and not inside a control.
   * @default "auto"
   */
  readonly focusable?: "auto" | false;
  /**
   * The control around the text that opens the tooltip, as a selector for `closest`: its keyboard focus and its pointer
   * rest both open it. For a text inside a row whose own link takes no pointer events (a nav tree row). Unset, the
   * nearest control (a link, a button, a menu item, a cell) does.
   */
  readonly host?: string;
  /**
   * How it knows it is cut: `observe` keeps measuring, `rest` measures only on pointer rest and keyboard focus (no
   * observer, for long lists). A rest text outside any control is measured once when the browser is idle (and again
   * after the window resizes), so a cut one still gets its tab stop.
   * @default the nearest `UIDefaultsProvider truncatedText.measure`, else "observe"
   */
  readonly measure?: TruncationMeasure;
  /** Called when the text starts or stops being cut. */
  readonly onTruncatedChange?: (truncated: boolean) => void;
  /** Classes on the tooltip popup. */
  readonly tooltipClassName?: string;
  /**
   * The element to draw, for a heading or a link: an element (`render={<a href="/jobs" />}`) or a function of the
   * props (`render={(props) => <h1 {...props}>{props.children}</h1>}`). @default a `<span>`
   */
  readonly render?: React.ReactElement | ((props: React.HTMLAttributes<HTMLElement>) => React.ReactElement);
}
/**
 * Text cut to one line (or clamped to `lines`) that shows its whole content in Kitora's tooltip on pointer rest and on
 * keyboard focus, only while part of it is hidden. Carries `data-truncated` while it is cut.
 */
export declare function TruncatedText<E extends HTMLElement = HTMLElement>(props: TruncatedTextProps<E>): import("react/jsx-runtime").JSX.Element;
//#endregion