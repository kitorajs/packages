import * as React from "react";
//#region src/truncate.d.ts
/** How many lines `TruncatedText` keeps, 1 to 6. */
export type TruncatedLines = 1 | 2 | 3 | 4 | 5 | 6;
/**
 * The controls whose keyboard focus opens the tooltip of a cut text inside them. A roving item (a tree row, an option, a
 * menu item) has `tabindex="-1"` until it is current and is still focused by the arrow keys, so any `tabindex` counts.
 */
export declare const TRUNCATED_TEXT_FOCUS_HOST = "a[href],button,summary,[tabindex],[role=\"treeitem\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"columnheader\"],[role=\"gridcell\"]";
export interface TruncatedTextProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "content"> {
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
   * hover both open it. For a text inside a row whose own link takes no pointer events (a nav tree row). Unset, the
   * nearest control's keyboard focus and a hover on the text itself open it.
   */
  readonly host?: string;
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
 * Text cut to one line (or clamped to `lines`) that shows its whole content in Kitora's tooltip on hover and on
 * keyboard focus, only while part of it is hidden. Carries `data-truncated` while it is cut.
 */
export declare function TruncatedText({ children, lines, tooltip, content, side, align, focusable, host: hostSelector, onTruncatedChange, tooltipClassName, render, className, ...rest }: TruncatedTextProps): import("react/jsx-runtime").JSX.Element;
//#endregion