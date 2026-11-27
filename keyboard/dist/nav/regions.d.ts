import { KeyboardPlugin } from "../core/keyboard.js";
//#region src/nav/regions.d.ts
/** An optional display label of a region, when neither `aria-label` nor `aria-labelledby` fits. */
export declare const REGION_LABEL_ATTR = "data-kb-region-label";
/** Marks the skip-link block `mountSkipLinks` renders, for the host's CSS (visually hidden until focused). */
export declare const SKIP_LINKS_ATTR = "data-kb-skip-links";
/** A declared region. */
export interface RegionInfo {
  readonly name: string;
  readonly label: string;
  readonly element: Element;
}
/** `createRegionNavigator` options. */
export interface RegionNavigatorOptions {
  /** Default the global `document`. */
  readonly document?: Document;
  /** Where regions are looked up (default the document element). */
  readonly root?: Element;
}
/** Moves focus between regions. */
export interface RegionNavigator {
  /** Visible regions in document order (hidden and inert ones are skipped). */
  regions(): readonly RegionInfo[];
  /** The innermost region around focus, or `null`. */
  current(): RegionInfo | null;
  /** Focus the next region (wrapping); false when there is none. */
  next(): boolean;
  previous(): boolean;
  /** Focus region `name`: its last focused element, else its first tabbable, else the region itself. */
  focus(name: string): boolean;
  detach(): void;
}
/** The region's accessible label (see the file header). */
export declare function regionLabel(el: Element): string;
/** Builds the F6 navigator; see the file header. */
export declare function createRegionNavigator(options?: RegionNavigatorOptions): RegionNavigator;
/** The command ids `regionNavigationPlugin` registers, in its namespace. */
export declare const REGION_COMMANDS: {
  readonly next: "regions.next";
  readonly previous: "regions.previous";
};
/** The plugin name; the engine requires its commands to live under `regions.` (K125). */
export declare const REGION_PLUGIN = "regions";
/** `regionNavigationPlugin` options: the keys (default F6 and Shift+F6, as in VS Code and every desktop browser). */
export interface RegionPluginOptions {
  readonly next?: string;
  readonly previous?: string;
}
/**
 * F6 / Shift+F6 as commands on the engine (K69), so they show in the
 * cheatsheet, can be rebound by the user and are shadowed by an open dialog
 * (K28). They fire inside fields too (`inputs: "allow"`): F6 types nothing.
 */
export declare function regionNavigationPlugin(nav: RegionNavigator, options?: RegionPluginOptions): KeyboardPlugin;
/** `mountSkipLinks` options. */
export interface SkipLinksOptions {
  /** Where the block goes, as its first child (default `document.body`). */
  readonly parent?: Element;
  /** The block's accessible name (default "Skip links"). */
  readonly label?: string;
  /** The link text for a region (default `Skip to <label>`). */
  readonly text?: (region: RegionInfo) => string;
  readonly className?: string;
}
/** A mounted skip-link block. */
export interface SkipLinks {
  readonly element: HTMLElement;
  /** Rebuilds the links after regions were added or removed. */
  refresh(): void;
  detach(): void;
}
/**
 * Skip links generated from the declared regions (K70): a `<nav>` of links,
 * first in the page, each moving focus into its region through the navigator
 * (so the last focused element is honoured). Framework-free; a React host can
 * render its own from `nav.regions()` instead.
 */
export declare function mountSkipLinks(nav: RegionNavigator, options?: SkipLinksOptions): SkipLinks;
//#endregion