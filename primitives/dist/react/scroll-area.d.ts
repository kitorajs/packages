import { OverflowEdgeThreshold } from "../core/scroll-area.js";
import { PartProps } from "./componentProps.js";
import * as React from "react";
//#region src/react/scroll-area.d.ts
/** What the root, viewport and content expose. */
export interface ScrollAreaRootState {
  scrolling: boolean;
  hasOverflowX: boolean;
  hasOverflowY: boolean;
  overflowXStart: boolean;
  overflowXEnd: boolean;
  overflowYStart: boolean;
  overflowYEnd: boolean;
  cornerHidden: boolean;
}
export interface ScrollAreaRootProps extends PartProps<"div", ScrollAreaRootState> {
  /** Px of remaining scroll below which an edge counts as reached for `data-overflow-*` (one number, or per edge). @default 0 */
  overflowEdgeThreshold?: OverflowEdgeThreshold | undefined;
}
/** The container: owns the measured state shared by viewport, scrollbars and thumbs. */
export declare const ScrollAreaRoot: React.ForwardRefExoticComponent<Omit<ScrollAreaRootProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace ScrollAreaRoot {
  type State = ScrollAreaRootState;
  type Props = ScrollAreaRootProps;
}
export interface ScrollAreaViewportProps extends PartProps<"div", ScrollAreaRootState> {}
/** The scrolling element. Measures the content and the scrollbars and keeps the thumbs in step. */
export declare const ScrollAreaViewport: React.ForwardRefExoticComponent<Omit<ScrollAreaViewportProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace ScrollAreaViewport {
  type State = ScrollAreaRootState;
  type Props = ScrollAreaViewportProps;
}
export interface ScrollAreaContentProps extends PartProps<"div", ScrollAreaRootState> {}
/** Optional wrapper around the content: its size changes (not just the viewport's) update the thumbs. */
export declare const ScrollAreaContent: React.ForwardRefExoticComponent<Omit<ScrollAreaContentProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace ScrollAreaContent {
  type State = ScrollAreaRootState;
  type Props = ScrollAreaContentProps;
}
/** What a scrollbar exposes. */
export interface ScrollAreaScrollbarState extends ScrollAreaRootState {
  hovering: boolean;
  orientation: "horizontal" | "vertical";
}
export interface ScrollAreaScrollbarProps extends PartProps<"div", ScrollAreaScrollbarState> {
  /** Which axis this scrollbar scrolls. @default "vertical" */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Keep the scrollbar mounted while its axis does not overflow. @default false */
  keepMounted?: boolean | undefined;
}
/** A track along one edge. Mounted only while its axis overflows, unless `keepMounted`. */
export declare const ScrollAreaScrollbar: React.ForwardRefExoticComponent<Omit<ScrollAreaScrollbarProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace ScrollAreaScrollbar {
  type State = ScrollAreaScrollbarState;
  type Props = ScrollAreaScrollbarProps;
}
/** What a thumb exposes. */
export interface ScrollAreaThumbState {
  orientation: "horizontal" | "vertical";
}
export interface ScrollAreaThumbProps extends PartProps<"div", ScrollAreaThumbState> {}
/** The draggable handle inside a scrollbar. */
export declare const ScrollAreaThumb: React.ForwardRefExoticComponent<Omit<ScrollAreaThumbProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace ScrollAreaThumb {
  type State = ScrollAreaThumbState;
  type Props = ScrollAreaThumbProps;
}
export interface ScrollAreaCornerProps extends PartProps<"div", Record<string, never>> {}
/** The square where a vertical and a horizontal scrollbar meet; rendered only while both overflow. */
export declare const ScrollAreaCorner: React.ForwardRefExoticComponent<Omit<ScrollAreaCornerProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace ScrollAreaCorner {
  type State = Record<string, never>;
  type Props = ScrollAreaCornerProps;
}
//#endregion