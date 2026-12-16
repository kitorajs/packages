import { Tabs as Tabs$1 } from "@kitora/primitives/react";
import { VariantProps } from "class-variance-authority";
//#region src/tabs.d.ts
/** The root of a set of tabs: holds the selected value and lays out the list and panels in a column (a row when vertical); `Tabs.Root` from @kitora/primitives. */
declare function Tabs({ className, orientation, ...props }: Tabs$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The tab list's classes by `variant`, `size` and `fill`, for a host that draws its own list. */
declare const tabsListVariants: (props?: ({
  variant?: "line" | "default" | null | undefined;
  size?: "sm" | "default" | "lg" | null | undefined;
  fill?: boolean | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type TabsListProps = Tabs$1.List.Props & VariantProps<typeof tabsListVariants> & {
  /**
   * Put the list in a horizontal scroll container (no visible bar, fades at the edges with hidden tabs), for more
   * tabs than fit. Arrow keys still move between tabs and the selected one scrolls into view. Horizontal tabs only.
   * @default false
   */
  scrollable?: boolean;
  /** Classes for the scroll container (`scrollable`). */
  scrollClassName?: string;
};
/** The row of tabs: `Tabs.List` from @kitora/primitives in the chosen `variant` and `size`, optionally full width or in a sideways scroller. */
declare function TabsList({ className, variant, size, fill, scrollable, scrollClassName, ...props }: TabsListProps): import("react/jsx-runtime").JSX.Element;
/** One tab in `TabsList`: raised (or underlined in `line`) while selected. */
declare function TabsTrigger({ className, ...props }: Tabs$1.Tab.Props): import("react/jsx-runtime").JSX.Element;
/**
 * Opt-in sliding selection: put it inside `TabsList` and it follows the selected tab with a short transition (none under
 * reduced motion), from the `--active-tab-*` variables the primitives' `Tabs.Indicator` writes. In the default variant
 * it is the raised pill (the same `--dk-tabs-selected*` slot values a selected tab reads); in `line` it is the 2px
 * underline (an inline-end bar in a vertical list). The tabs stop drawing their own selection while it is there.
 * Its `left` is physical on purpose: the primitive measures the tab from the list's physical left edge.
 */
declare function TabsIndicator({ className, ...props }: Tabs$1.Indicator.Props): import("react/jsx-runtime").JSX.Element;
/** The panel a tab shows; `Tabs.Panel` from @kitora/primitives. */
declare function TabsContent({ className, ...props }: Tabs$1.Panel.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Tabs, TabsContent, TabsIndicator, TabsList, type TabsListProps, TabsTrigger, tabsListVariants };