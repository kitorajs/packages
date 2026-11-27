import { useRender } from "@kitora/primitives/react";
import * as React from "react";
//#region src/overflow-list.d.ts
/** What a custom `renderOverflow` gets besides the hidden items. */
export interface OverflowListOverflowProps {
  /** Attach to the control that takes focus when the focused item overflows. */
  readonly ref: React.RefCallback<HTMLElement>;
  /** The control's accessible name (`overflowLabel(n)`). */
  readonly label: string;
}
export type OverflowListProps<T> = Omit<useRender.ComponentProps<"ul">, "children"> & {
  /** The items, in order. */
  readonly items: readonly T[];
  /** A stable key per item; also what `onOverflowChange` reports. */
  readonly getKey: (item: T) => string;
  /** Draws one item, in the row and in the overflow list. */
  readonly renderItem: (item: T, index: number) => React.ReactNode;
  /** Replaces the default "+N" button and popover. */
  readonly renderOverflow?: (hidden: T[], props: OverflowListOverflowProps) => React.ReactNode;
  /** The space between items, in px. @default 4 */
  readonly gap?: number;
  /** The most items shown even when more would fit. */
  readonly maxVisible?: number;
  /** Which end gives way: `end` hides trailing items, `start` leading ones. @default "end" */
  readonly collapseFrom?: "start" | "end";
  /** The "+N" control's accessible name, from the hidden count; the default gives "3 more". @default `defaultOverflowLabel` */
  readonly overflowLabel?: (count: number) => string;
  /** Called with the hidden items' keys, in source order, whenever that set changes. */
  readonly onOverflowChange?: (hiddenKeys: string[]) => void;
};
/**
 * A single row of items that keeps what fits and puts the rest behind a "+N" button opening a popover. `items`, `getKey` and
 * `renderItem` are required; `collapseFrom="start"` hides leading items instead, `maxVisible` caps the row, `renderOverflow` replaces
 * the "+N". Renders a `<ul role="list">` of `<li>`s (`render` draws the list as another element).
 */
declare function OverflowList<T>({ items, getKey, renderItem, renderOverflow, gap, maxVisible, collapseFrom, overflowLabel, onOverflowChange, className, style, render, ...props }: OverflowListProps<T>): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion
export { OverflowList };