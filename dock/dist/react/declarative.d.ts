import { Orientation, Side, TabPosition, ViewMode } from "../core/vocabulary.js";
import { JsonObject, PaneConstraints } from "../core/types.js";
import { LayoutExtras, LayoutSpec } from "../core/build.js";
import { ReactNode } from "react";
//#region src/react/declarative.d.ts
export interface DockSplitProps extends PaneConstraints {
  /** `horizontal` lays the children out as a row, `vertical` as a column. */
  readonly orientation: Orientation;
  /** Fraction of the parent split. */
  readonly size?: number;
  /** Whether the split starts collapsed to its `collapsedPx`. */
  readonly collapsed?: boolean;
  /** The split's `<DockSplit>` and `<DockGroup>` children, in order. */
  readonly children?: ReactNode;
}
export interface DockGroupProps extends PaneConstraints {
  /** The group's node id; generated when omitted. */
  readonly id?: string;
  /** Fraction of the parent split. */
  readonly size?: number;
  /** Whether the group starts collapsed to its `collapsedPx`. */
  readonly collapsed?: boolean;
  /** Whether the group refuses reorders, drops, closing and splitting (DK28). */
  readonly locked?: boolean;
  /** Whether the group stays, showing its watermark, after its last panel closes (DK27). */
  readonly keepWhenEmpty?: boolean;
  /** Where the tab strip sits; absent means `top` (DK23). */
  readonly tabPosition?: TabPosition;
  /** Panel id shown first; default the first `<DockPanel>`. */
  readonly active?: string;
  /** The group's `<DockPanel>` children, in tab order. */
  readonly children?: ReactNode;
}
/** A border (DK47): `<DockPanel>` children are its views. */
export interface DockBorderProps {
  /** The side of the dock the border runs along. */
  readonly side: Side;
  /** The open view's id; null starts collapsed; default the first view. */
  readonly open?: string | null;
  /** The open view's size in px across the border; absent means `DEFAULT_BORDER_PX`. */
  readonly sizePx?: number;
  /** The border's `<DockPanel>` children, in bar order. */
  readonly children?: ReactNode;
}
export interface DockPanelProps {
  /** The panel's id, unique in the layout. */
  readonly id: string;
  /** Registry key; default the id. */
  readonly component?: string;
  /** The text on the panel's tab; absent means the id. */
  readonly title?: string;
  /** Saved, JSON-safe data the panel's component reads (DK77). */
  readonly params?: JsonObject;
  /** Whether the panel shows a close control and accepts `close-panel`; absent means closable (DK28). */
  readonly closable?: boolean;
  /** Whether the tab can be dragged; absent means draggable (DK28). */
  readonly draggable?: boolean;
  /** Where a tool panel lives: `docked` or `unpinned` (DK54). */
  readonly viewMode?: ViewMode;
}
/** A border along one side. Renders nothing; read by `<Dock>`. */
export declare function DockBorder(_props: DockBorderProps): ReactNode;
/** A row or column of groups and splits. Renders nothing; read by `<Dock>`. */
export declare function DockSplit(_props: DockSplitProps): ReactNode;
/** A tab group. Renders nothing; read by `<Dock>`. */
export declare function DockGroup(_props: DockGroupProps): ReactNode;
/** A panel in a group. Renders nothing; read by `<Dock>`. */
export declare function DockPanel(_props: DockPanelProps): ReactNode;
/** The borders described by `<DockBorder>` children (DK47). */
export declare function layoutExtrasFrom(children: ReactNode): LayoutExtras;
/** The layout spec described by `<Dock>`'s JSX children; null when they describe none. */
export declare function layoutSpecFrom(children: ReactNode): LayoutSpec | null;
//#endregion