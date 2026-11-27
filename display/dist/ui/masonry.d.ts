import { MasonryColumnsMap } from "../core/masonry.js";
import { HTMLAttributes, ReactNode } from "react";
//#region src/ui/masonry.d.ts
/** The gap between items in pixels: one number for both directions, or `{ x, y }`. */
export type MasonryGap = number | {
  readonly x: number;
  readonly y: number;
};
export interface MasonryProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /**
   * Columns: a fixed count, or a responsive map such as `{ base: 1, sm: 2, lg: 4 }` whose
   * breakpoints are the viewport's width, as Tailwind's `sm:` / `lg:` are (640, 768, 1024, 1280,
   * 1536). For columns that follow the Masonry's own width (a side panel), use `minColumnWidth`.
   * @default 3
   */
  readonly columns?: number | MasonryColumnsMap;
  /** As many columns as fit in the Masonry's own width at this width or wider (pixels), like a container query; used instead of `columns` when given. */
  readonly minColumnWidth?: number;
  /**
   * Gap between items in pixels, or `{ x, y }`.
   * @default 12
   */
  readonly gap?: MasonryGap;
  /**
   * `false`: each next item goes into the shortest column (columns end close together, the visual
   * order stays close to the source order). `true`: item i goes into column i % columns, so the
   * visual order matches the source order row by row exactly, with ragged column ends.
   * @default false
   */
  readonly sequential?: boolean;
  /** Columns for the server render and the first paint, before anything is measured; default `columns` (a map's `base`), else 1. */
  readonly defaultColumns?: number;
  /**
   * `ul` gives list semantics (each item becomes an `li`, named by `label`); `div` is a plain container.
   * @default "div"
   */
  readonly as?: "div" | "ul";
  /** The accessible name of the list (`aria-label`), for `as="ul"`. */
  readonly label?: string;
  /**
   * Ease items to their new place when the layout changes. Off by default, and never under reduced motion.
   * @default false
   */
  readonly animate?: boolean;
  /** Called with the column count whenever it changes (also once on the first measurement). */
  readonly onLayoutChange?: (columns: number) => void;
  /** The items: `MasonryItem`s, or any elements (each is wrapped in one). */
  readonly children?: ReactNode;
}
export interface MasonryItemProps extends HTMLAttributes<HTMLElement> {
  /** The item's content: a card, an image, anything of its own height. */
  readonly children?: ReactNode;
}
/**
 * Items of mixed heights in columns, with the DOM, Tab order and screen-reader order kept in source
 * order. Columns come from a count, a responsive map or a minimum width; first paint is a plain
 * grid of `defaultColumns`, then items are measured and packed.
 */
export declare function Masonry({ columns, minColumnWidth, gap, sequential, defaultColumns, as, label, animate, onLayoutChange, className, style, children, ...rest }: MasonryProps): import("react/jsx-runtime").JSX.Element;
/** One item of a `Masonry`: an `li` inside `as="ul"`, else a `div`. Its place is set by the Masonry; style its content freely. */
export declare function MasonryItem({ className, style, children, ...rest }: MasonryItemProps): import("react/jsx-runtime").JSX.Element;
//#endregion