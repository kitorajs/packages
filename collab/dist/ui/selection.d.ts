import { Peer } from "../core/model.js";
import { ReactNode } from "react";
//#region src/ui/selection.d.ts
/** Props of {@link SelectionMark}. */
export interface SelectionMarkProps {
  /** The surface the item is on (same string the selectors publish). */
  readonly surface: string;
  /** The item's id, matched against peers' selected ids. */
  readonly id: string;
  /** The item to outline. */
  readonly children: ReactNode;
  /** Class on the wrapper. */
  readonly className?: string;
  /** Classes for each part: the `root` wrapper, the `badges` row and each `badge`. */
  readonly classNames?: {
    readonly root?: string;
    readonly badges?: string;
    readonly badge?: string;
  };
  /** Replace the name chips. */
  readonly renderBadge?: (peer: Peer<unknown>) => ReactNode;
  /**
   * Whether to hide the name chips and keep only the ring.
   * @default false
   */
  readonly hideNames?: boolean;
}
/** Outline an item that other clients have selected, with their names. */
export declare function SelectionMark({ surface, id, children, className, classNames, renderBadge, hideNames }: SelectionMarkProps): import("react/jsx-runtime").JSX.Element;
/** Props of {@link FollowBanner}. */
export interface FollowBannerProps {
  /** The peer being followed; nothing renders while null. */
  readonly following: Peer<unknown> | null;
  /** Called when the user presses the stop button. */
  readonly onStop: () => void;
  /** The pill's text (default "Following Ada Lovelace"). */
  readonly renderLabel?: (leader: Peer<unknown>) => ReactNode;
  /**
   * The stop button's text.
   * @default "Stop"
   */
  readonly stopLabel?: ReactNode;
  /** Class on the frame. */
  readonly className?: string;
  /** Classes for each part: the `root` frame, the `pill`, its `label` and the `stop` button. */
  readonly classNames?: {
    readonly root?: string;
    readonly pill?: string;
    readonly label?: string;
    readonly stop?: string;
  };
}
/** A coloured frame and pill over a surface while following someone. Place it inside the surface's positioned container. */
export declare function FollowBanner({ following, onStop, renderLabel, stopLabel, className, classNames }: FollowBannerProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion