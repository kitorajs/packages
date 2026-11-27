import { SpinnerProps } from "./progress.js";
import { ReactNode } from "react";
//#region src/ui/loading-overlay.d.ts
/** How the content behind the spinner is muted: a translucent fill, a blur on top of it, or nothing (the spinner alone). */
export declare const LOADING_OVERLAY_BACKDROPS: readonly ["dim", "blur", "none"];
/** One of {@link LOADING_OVERLAY_BACKDROPS}. */
export type LoadingOverlayBackdrop = (typeof LOADING_OVERLAY_BACKDROPS)[number];
/** The parts a `classNames` map can style. */
export interface LoadingOverlayClassNames {
  /** The `position: relative` host (`aria-busy`). */
  readonly root?: string;
  /** The wrapper around the children (`inert` while visible). */
  readonly content?: string;
  /** The cover: backdrop and centring. */
  readonly overlay?: string;
  /** The spinner and its visible label. */
  readonly indicator?: string;
}
export interface LoadingOverlayProps {
  /**
   * Whether the region is loading. True by default, so `{loading && <LoadingOverlay …/>}`-style hosts read naturally; usually bound to a query's pending flag.
   * @default true
   */
  readonly visible?: boolean;
  /**
   * Names the spinner's status (and shows under it with `showLabel`).
   * @default "Loading"
   */
  readonly label?: string;
  /**
   * Whether the label is printed under the spinner as well as announced; off, the spinner stands alone, named.
   * @default false
   */
  readonly showLabel?: boolean;
  /**
   * How the content behind the spinner is muted.
   * @default "dim"
   */
  readonly backdrop?: LoadingOverlayBackdrop;
  /**
   * The spinner's size.
   * @default "md"
   */
  readonly size?: SpinnerProps["size"];
  /**
   * The spinner's style.
   * @default "ring"
   */
  readonly variant?: SpinnerProps["variant"];
  /** Replaces the spinner (and its label) entirely: a progress ring, a brand mark. Give it its own `role="status"` and name. */
  readonly indicator?: ReactNode;
  /** Classes on the root, the `position: relative` host. */
  readonly className?: string;
  /**
   * A class per part (root, content, overlay, indicator).
   * @default {}
   */
  readonly classNames?: LoadingOverlayClassNames;
  /** The region's content; it stays mounted (and keeps its state) under the cover. */
  readonly children?: ReactNode;
}
/** See the file header. */
export declare function LoadingOverlay({ visible, label, showLabel, backdrop, size, variant, indicator, className, classNames, children }: LoadingOverlayProps): import("react/jsx-runtime").JSX.Element;
//#endregion