import { TextMeasurer } from "../core/text.js";
import { LaidNode, NavDirection, TreeLayout, TreeLink } from "../core/tree.js";
import { MindNode, MindSizing } from "../core/mindmap.js";
import { PanZoom } from "./pan-zoom.js";
import { KeyBindings } from "./keys.js";
import { CSSProperties, KeyboardEvent, ReactNode } from "react";
//#region src/react/mindmap.d.ts
/** What a key can do in the mind map (typing a character to rename stays plain text input). */
export type MindMapCommand = "up" | "down" | "left" | "right" | "addChild" | "addNext" | "remove" | "toggle" | "rename" | "toRoot";
/**
 * The mind map's default keys (XMind-style), in the keyboard kit's grammar. Pass `keymap` to rebind;
 * `addNext` adds a sibling, or a child when the root is selected.
 */
export declare const MIND_MAP_KEYMAP: KeyBindings<MindMapCommand>;
/** Options for `useMindMap`: the tree (controlled or not), selection, sizing, gaps and keys. */
export interface MindMapOptions {
  /** Controlled tree: the map shows this and reports edits through `onChange`. */
  readonly root?: MindNode;
  /** Uncontrolled starting tree; a single "Central topic" when neither is given. */
  readonly defaultRoot?: MindNode;
  /** Called when the tree changes, with the new root. */
  readonly onChange?: (root: MindNode) => void;
  /** Controlled selected topic; report moves through `onSelectedIdChange`. */
  readonly selectedId?: string;
  /** Uncontrolled first selection (default: the root). */
  readonly defaultSelectedId?: string;
  /** Called when the selected topic changes, with its id. */
  readonly onSelectedIdChange?: (id: string) => void;
  /**
   * Whether the root's children spread to both sides, rather than all to the right.
   * @default true
   */
  readonly balanced?: boolean;
  /**
   * Topic box sizes (fonts, padding, heights, maximum width).
   * @default `DEFAULT_MIND_SIZING`
   */
  readonly sizing?: MindSizing;
  /** Measures topic text; a measurer using the page font when omitted. */
  readonly measurer?: TextMeasurer;
  /** Mints ids for new topics; short time-based ids when omitted. */
  readonly createId?: () => string;
  /**
   * Text of a freshly added topic.
   * @default "New topic"
   */
  readonly newTopicText?: string;
  /**
   * Gap between sibling topics, in pixels.
   * @default 10
   */
  readonly siblingGap?: number;
  /**
   * Gap between a topic and its children's level, in pixels.
   * @default 44
   */
  readonly levelGap?: number;
  /** Rebind the keys (merged over `MIND_MAP_KEYMAP`). */
  readonly keymap?: KeyBindings<MindMapCommand>;
}
/** What `useMindMap` returns: the tree, its layout and selection, the edit actions and the pan/zoom surface. */
export interface MindMapController {
  /** The current tree. */
  readonly root: MindNode;
  /** Where every visible topic and link sits. */
  readonly layout: TreeLayout;
  /** Each topic's branch colour, by id. */
  readonly colors: ReadonlyMap<string, string>;
  /** The selected topic's id. */
  readonly selectedId: string;
  /** The topic being renamed, or null. */
  readonly editingId: string | null;
  /** The text the editor opened with (a typed first character replaces the topic). */
  readonly editSeed: string | null;
  select(id: string): void;
  addChild(parentId?: string): void;
  addSibling(id?: string): void;
  remove(id?: string): void;
  toggle(id?: string): void;
  startEdit(id?: string, seed?: string): void;
  commitEdit(text: string): void;
  cancelEdit(): void;
  move(direction: NavDirection): void;
  /** Keyboard handler for the tree container (Tab child, Enter sibling, Delete, Space fold, F2, arrows). */
  onKeyDown(e: KeyboardEvent<HTMLElement>): void;
  readonly pan: PanZoom;
  fit(): void;
}
/** Mind map state: the tree, layout, selection, in-place editing, XMind-style keys and pan/zoom. Draw it with `MindMapCanvas`. */
export declare function useMindMap(options: MindMapOptions): MindMapController;
/** What a topic renderer receives. */
export interface MindTopicProps {
  /** The topic to draw. */
  readonly node: MindNode;
  /** The topic's placed box. */
  readonly laid: LaidNode;
  /** Whether this is the root topic. */
  readonly isRoot: boolean;
  /** Whether the topic is selected. */
  readonly selected: boolean;
  /** The topic's branch colour. */
  readonly color: string;
  /** Topics folded away under this one (0 when expanded or a leaf). */
  readonly hiddenCount: number;
  /** The mind map, for actions such as `toggle` or `startEdit`. */
  readonly controller: MindMapController;
}
/** Classes for the parts of `MindMapCanvas`. */
export interface MindMapCanvasClassNames {
  /** The focusable `tree` element. */
  readonly surface?: string;
  /** Each topic's `treeitem`. */
  readonly topic?: string;
  /** The rename input. */
  readonly editor?: string;
  /** Each default link path. */
  readonly link?: string;
}
export interface MindMapCanvasProps {
  /** The mind map to draw, from `useMindMap`. */
  readonly controller: MindMapController;
  /** Topic content (inside the positioned treeitem). Defaults to the text. */
  readonly renderTopic?: (props: MindTopicProps) => ReactNode;
  /** Link drawing; defaults to a curve in the branch colour. */
  readonly renderLink?: (props: {
    readonly link: TreeLink;
    readonly color: string;
    readonly path: string;
  }) => ReactNode;
  /** Class for the outer pan/zoom surface. */
  readonly className?: string;
  /**
   * Classes for the tree, topics, rename input and links.
   * @default {}
   */
  readonly classNames?: MindMapCanvasClassNames;
  /**
   * Accessible name of the tree.
   * @default "Mind map"
   */
  readonly label?: string;
  /** Content over the surface, outside the tree, such as zoom controls. */
  readonly children?: ReactNode;
}
/** The headless mind map: a `tree` with one `treeitem` per topic, focus tracked by aria-activedescendant. */
export declare function MindMapCanvas({ controller: c, renderTopic, renderLink, className, classNames, label, children }: MindMapCanvasProps): import("react/jsx-runtime").JSX.Element;
/** CSS with custom properties (`--topic-color`), typed without casts. */
export type CssVars = CSSProperties & {
  readonly [k: `--${string}`]: string | number;
};
//#endregion