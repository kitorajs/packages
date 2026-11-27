import { Peer } from "../core/model.js";
import { ReactNode } from "react";
//#region src/ui/cursors.d.ts
/** The overlay that cursors are positioned in; never takes pointer input. */
export declare function CursorLayer({ children, className }: {
  /** The cursors to position in the layer. */
  readonly children?: ReactNode;
  /** Class on the layer, merged with its absolute full-size defaults. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Props of {@link CursorPointer}. */
export interface CursorPointerProps {
  /** The arrow's and name tag's colour (the peer's colour). */
  readonly color: string;
  /** The name in the tag. */
  readonly name: string;
  /** Horizontal position in layer pixels. */
  readonly x: number;
  /** Vertical position in layer pixels. */
  readonly y: number;
  /**
   * Whether to show the name tag.
   * @default true
   */
  readonly showName?: boolean;
  /**
   * Whether to fade the arrow (an idle or away peer); the name tag stays readable.
   * @default false
   */
  readonly dimmed?: boolean;
  /** Class on the pointer's wrapper. */
  readonly className?: string;
  /** `arrow` styles the arrow, `name` the name tag. */
  readonly classNames?: {
    readonly arrow?: string;
    readonly name?: string;
  };
}
/** One pointer arrow with a name tag at (x, y) of the layer. */
export declare function CursorPointer({ color, name, x, y, showName, dimmed, className, classNames }: CursorPointerProps): import("react/jsx-runtime").JSX.Element;
/** Props of {@link LiveCursors}. */
export interface LiveCursorsProps {
  /** The surface whose cursors to draw (same string the senders pass to `useCursorBroadcast`). */
  readonly surface: string;
  /** Map a surface point to layer pixels (pan and zoom); identity by default. */
  readonly project?: (point: {
    readonly x: number;
    readonly y: number;
  }) => {
    readonly x: number;
    readonly y: number;
  };
  /** Replace the default pointer. */
  readonly renderCursor?: (peer: Peer<unknown>, at: {
    readonly x: number;
    readonly y: number;
  }) => ReactNode;
  /**
   * Whether the default pointers show their name tags.
   * @default true
   */
  readonly showNames?: boolean;
  /** Class on the cursor layer. */
  readonly className?: string;
  /** Classes for each part: the `layer`, each `pointer`, its `arrow` and its `name` tag. */
  readonly classNames?: {
    readonly layer?: string;
    readonly pointer?: string;
    readonly arrow?: string;
    readonly name?: string;
  };
}
/** The preset: every other client's cursor on `surface`, in a {@link CursorLayer}. Place it inside the surface's positioned container. */
export declare function LiveCursors({ surface, project, renderCursor, showNames, className, classNames }: LiveCursorsProps): import("react/jsx-runtime").JSX.Element;
//#endregion