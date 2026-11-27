import { OrgPerson } from "../core/orgchart.js";
import { MindMapController, MindMapOptions, MindTopicProps } from "../react/mindmap.js";
import { OrgCardProps, OrgChartController, OrgChartOptions } from "../react/orgchart.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/trees.d.ts
/** Topic wrapper classes by depth and state; `--topic-color` carries the branch colour. */
export declare const TOPIC_CLASS: string;
/** The mind map preset's topic content: the text, plus a fold button that shows the hidden count on a folded branch. */
export declare function DefaultTopic({ node, isRoot, hiddenCount, controller }: MindTopicProps): import("react/jsx-runtime").JSX.Element;
export interface MindMapViewProps {
  /** The mind map to show, from `useMindMap`. */
  readonly controller: MindMapController;
  /** Class for the surface. */
  readonly className?: string;
  /**
   * Whether to show the tool bar (add, fold, delete, zoom, fit).
   * @default true
   */
  readonly toolbar?: boolean;
  /**
   * Topic content.
   * @default `DefaultTopic`
   */
  readonly renderTopic?: (props: MindTopicProps) => ReactNode;
  /** Accessible name of the tree; "Mind map" when omitted. */
  readonly label?: string;
}
/** The styled mind map for a controller you hold (`useMindMap`), with an optional tool bar. */
export declare function MindMapView({ controller: c, className, toolbar, renderTopic, label }: MindMapViewProps): import("react/jsx-runtime").JSX.Element;
export interface MindMapProps extends MindMapOptions {
  /** Class for the surface. */
  readonly className?: string;
  /** Whether to show the tool bar (add, fold, delete, zoom, fit); shown when omitted. */
  readonly toolbar?: boolean;
  /** Accessible name of the tree; "Mind map" when omitted. */
  readonly label?: string;
}
/** A complete mind map: pass `defaultRoot` (or `root` + `onChange`). */
export declare function MindMap({ className, toolbar, label, ...options }: MindMapProps): import("react/jsx-runtime").JSX.Element;
/** Two-letter initials for an avatar. */
export declare const initials: (name: string) => string;
/** A stable avatar colour for `key` (a department or name), from a fixed set that keeps white initials readable. */
export declare function avatarColor(key: string): string;
/** Org card classes by state: search hit, hit in focus, selected. */
export declare const CARD_CLASS: string;
/** The org chart preset's card: avatar initials, name, title and department, plus a toggle for a manager's reports. */
export declare function DefaultOrgCard<T extends OrgPerson>({ node, collapsed, total, controller }: OrgCardProps<T>): import("react/jsx-runtime").JSX.Element;
export interface OrgChartViewProps<T extends OrgPerson> {
  /** The org chart to show, from `useOrgChart`. */
  readonly controller: OrgChartController<T>;
  /** Class for the surface. */
  readonly className?: string;
  /**
   * Whether to show the search box and the tool bar (expand, collapse, zoom, fit).
   * @default true
   */
  readonly toolbar?: boolean;
  /**
   * Card content.
   * @default `DefaultOrgCard`
   */
  readonly renderCard?: (props: OrgCardProps<T>) => ReactNode;
  /** Accessible name of the tree; "Org chart" when omitted. */
  readonly label?: string;
}
/** The styled org chart for a controller you hold (`useOrgChart`), with search and an optional tool bar. */
export declare function OrgChartView<T extends OrgPerson>({ controller: c, className, toolbar, renderCard, label }: OrgChartViewProps<T>): import("react/jsx-runtime").JSX.Element;
export interface OrgChartProps<T extends OrgPerson> extends OrgChartOptions<T> {
  /** Class for the surface. */
  readonly className?: string;
  /** Whether to show the search box and the tool bar; shown when omitted. */
  readonly toolbar?: boolean;
  /** Card content; `DefaultOrgCard` when omitted. */
  readonly renderCard?: (props: OrgCardProps<T>) => ReactNode;
  /** Accessible name of the tree; "Org chart" when omitted. */
  readonly label?: string;
}
/** A complete org chart from a flat people list with manager ids. */
export declare function OrgChart<T extends OrgPerson>({ className, toolbar, renderCard, label, ...options }: OrgChartProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion