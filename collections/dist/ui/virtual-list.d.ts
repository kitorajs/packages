import { UseVirtualListOptions, VirtualItem, VirtualListState } from "../react/virtual.js";
import "../react/index.js";
import { CSSProperties, ReactNode, Ref } from "react";
//#region src/ui/virtual-list.d.ts
/** The list state for parts written by the app; throws outside `VirtualList.Root`. */
export declare function useVirtualListContext(): VirtualListState;
/** What `handleRef` exposes, so a host can scroll the list from outside (a jump-to-row field). */
export interface VirtualListHandle {
  readonly scrollToIndex: VirtualListState["scrollToIndex"];
  readonly scrollToOffset: VirtualListState["scrollToOffset"];
}
/** `VirtualList.Root` props. */
export interface VirtualListRootProps extends UseVirtualListOptions {
  /** Accessible name of the scroll region. */
  readonly "aria-label": string;
  /** Viewport height in px. @default 320 */
  readonly height?: number;
  /** `scrollToIndex` / `scrollToOffset` for the host. */
  readonly handleRef?: Ref<VirtualListHandle>;
  /** Class names for the scroll viewport. */
  readonly className?: string;
  /** The parts inside, or a function of the list state that returns them. */
  readonly children: ReactNode | ((list: VirtualListState) => ReactNode);
}
/** The scroll viewport of a `VirtualList`: owns the list state and gives it to the parts inside. */
declare function Root({ "aria-label": label, height, handleRef, className, children, ...options }: VirtualListRootProps): import("react/jsx-runtime").JSX.Element;
/** `VirtualList.Content` props. */
export interface VirtualListContentProps {
  /** Class names for the spacer. */
  readonly className?: string;
  /** One mounted row; usually a `VirtualList.Item`. */
  readonly children: (item: VirtualItem) => ReactNode;
}
/** The spacer of a `VirtualList`, sized to every row's total height; calls its child function for each mounted row. */
declare function Content({ className, children }: VirtualListContentProps): import("react/jsx-runtime").JSX.Element;
/** `VirtualList.Item` props. */
export interface VirtualListItemProps {
  /** The mounted row this element draws. */
  readonly item: VirtualItem;
  /** Class names for the row. */
  readonly className?: string;
  /** Inline style, merged over the row's position. */
  readonly style?: CSSProperties;
  /** The row's content. */
  readonly children: ReactNode;
}
/** One row of a `VirtualList`, placed at its offset; measured for its height when the list has `estimateSize`. */
declare function Item({ item, className, style, children }: VirtualListItemProps): import("react/jsx-runtime").JSX.Element;
/** The preset's props: the Root's, plus one renderer per row. */
export interface VirtualListProps extends Omit<VirtualListRootProps, "children"> {
  /** Draws row `index`. */
  readonly renderItem: (index: number, item: VirtualItem) => ReactNode;
  /** Class names for every row. */
  readonly itemClassName?: string;
}
/** Root > Content > Item, built only from the public parts. */
declare function VirtualListPreset({ renderItem, itemClassName, ...root }: VirtualListProps): import("react/jsx-runtime").JSX.Element;
/** See the file header. */
export declare const VirtualList: typeof VirtualListPreset & {
  Root: typeof Root;
  Content: typeof Content;
  Item: typeof Item;
};
//#endregion
export { Content as VirtualListContent, Item as VirtualListItem, Root as VirtualListRoot };