import { LaidNode, TreeLayout, TreeLink } from "../core/tree.js";
import { OrgNode, OrgPerson } from "../core/orgchart.js";
import { PanZoom } from "./pan-zoom.js";
import { KeyBindings } from "./keys.js";
import { KeyboardEvent, ReactNode } from "react";
//#region src/react/orgchart.d.ts
/** What a key can do in the org chart. */
export type OrgChartCommand = "up" | "down" | "left" | "right" | "toggle" | "first";
/** The org chart's default keys, in the keyboard kit's grammar. Pass `keymap` to rebind. */
export declare const ORG_CHART_KEYMAP: KeyBindings<OrgChartCommand>;
/** Options for `useOrgChart`: the people list, collapse and selection state, card size, gaps, search fields and keys. */
export interface OrgChartOptions<T extends OrgPerson> {
  /** Everyone in the chart, as a flat list with manager ids. */
  readonly people: readonly T[];
  /** Controlled collapsed managers. */
  readonly collapsed?: ReadonlySet<string>;
  /** Called when a manager is folded or unfolded, with the ids of every collapsed manager. */
  readonly onCollapsedChange?: (collapsed: ReadonlySet<string>) => void;
  /** Controlled selected person; report moves through `onSelectedIdChange`. */
  readonly selectedId?: string | null;
  /** Uncontrolled first selection (default: the first root). */
  readonly defaultSelectedId?: string | null;
  /** Called when the selected person changes, with their id. */
  readonly onSelectedIdChange?: (id: string) => void;
  /**
   * Start with managers below this depth folded (0 = only the top shows its reports).
   * @default 2
   */
  readonly initialDepth?: number;
  /**
   * The size of every card, in pixels.
   * @default { w: 196, h: 64 }
   */
  readonly card?: {
    readonly w: number;
    readonly h: number;
  };
  /**
   * Gap between sibling cards, in pixels.
   * @default 14
   */
  readonly siblingGap?: number;
  /**
   * Gap between a manager and their reports' level, in pixels.
   * @default 40
   */
  readonly levelGap?: number;
  /** Text fields search looks in. */
  readonly searchFields?: (p: T) => readonly (string | undefined)[];
  /** Rebind the keys (merged over `ORG_CHART_KEYMAP`). */
  readonly keymap?: KeyBindings<OrgChartCommand>;
}
/** What `useOrgChart` returns: the forest, its layout, collapse, selection and search state, actions and the pan/zoom surface. */
export interface OrgChartController<T extends OrgPerson> {
  /** One tree per top-level person. */
  readonly forest: readonly OrgNode<T>[];
  /** Where every visible card and link sits. */
  readonly layout: TreeLayout;
  /** Ids of the folded managers. */
  readonly collapsed: ReadonlySet<string>;
  /** The selected person's id, or null. */
  readonly selectedId: string | null;
  /** The search text. */
  readonly query: string;
  /** Ids of the people the search matched, in tree order. */
  readonly matches: readonly string[];
  /** Index into `matches` of the hit in focus. */
  readonly activeMatch: number;
  select(id: string): void;
  toggle(id: string): void;
  expandAll(): void;
  collapseAll(): void;
  setQuery(query: string): void;
  nextMatch(step?: 1 | -1): void;
  onKeyDown(e: KeyboardEvent<HTMLElement>): void;
  readonly pan: PanZoom;
  fit(): void;
  /** Centre the view on a person. */
  focus(id: string): void;
}
/** Org chart state: the forest built from a flat people list, collapse, search that reveals hits, arrow keys and pan/zoom. Draw it with `OrgChartCanvas`. */
export declare function useOrgChart<T extends OrgPerson>(options: OrgChartOptions<T>): OrgChartController<T>;
/** What a card renderer receives. */
export interface OrgCardProps<T extends OrgPerson> {
  /** The person's node, with their reports. */
  readonly node: OrgNode<T>;
  /** The card's placed box. */
  readonly laid: LaidNode;
  /** Whether the person is selected. */
  readonly selected: boolean;
  /** A search hit, and the hit currently in focus. */
  readonly match: boolean;
  /** Whether the person is the search hit in focus. */
  readonly activeMatch: boolean;
  /** Whether the person's reports are folded away. */
  readonly collapsed: boolean;
  /** Everyone below, at any depth. */
  readonly total: number;
  /** The org chart, for actions such as `toggle` or `focus`. */
  readonly controller: OrgChartController<T>;
}
export interface OrgChartCanvasProps<T extends OrgPerson> {
  /** The org chart to draw, from `useOrgChart`. */
  readonly controller: OrgChartController<T>;
  /** Card content (inside the positioned treeitem); the person's name when omitted. */
  readonly renderCard?: (props: OrgCardProps<T>) => ReactNode;
  /** Link drawing, given the link and its elbow path; a faint line when omitted. */
  readonly renderLink?: (props: {
    readonly link: TreeLink;
    readonly path: string;
  }) => ReactNode;
  /** Class for the outer pan/zoom surface. */
  readonly className?: string;
  /**
   * Classes for the focusable tree (`surface`), each card's treeitem (`card`) and each default link (`link`).
   * @default {}
   */
  readonly classNames?: {
    readonly surface?: string;
    readonly card?: string;
    readonly link?: string;
  };
  /**
   * Accessible name of the tree.
   * @default "Org chart"
   */
  readonly label?: string;
  /** Content over the surface, outside the tree, such as zoom controls or a search box. */
  readonly children?: ReactNode;
}
/** The headless org chart: a `tree` of person cards over elbow links on a pan/zoom surface, focus tracked by aria-activedescendant. */
export declare function OrgChartCanvas<T extends OrgPerson>({ controller: c, renderCard, renderLink, className, classNames, label, children }: OrgChartCanvasProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion