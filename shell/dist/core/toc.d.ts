//#region src/core/toc.d.ts
/** One heading the contents list: its element id (the link's `#fragment`), its text, and its level (2 for an `h2`, …). */
export interface TocHeading {
  readonly id: string;
  readonly label: string;
  readonly level: number;
}
/** A heading with the headings nested under it (every following heading of a deeper level, up to the next one of its level or higher). */
export interface TocNode extends TocHeading {
  /** Depth in the tree: 0 for the shallowest headings present, whatever their level. */
  readonly depth: number;
  readonly children: readonly TocNode[];
}
/**
 * Nests `headings` by level. The shallowest level present is depth 0, so a page whose top headings are `h2`s does not render an empty `h1` tier;
 * a skipped level (an `h4` straight under an `h2`) nests one step, not two. `maxDepth` drops deeper headings (default: keep all).
 */
export declare function buildTocTree(headings: readonly TocHeading[], maxDepth?: number): TocNode[];
/** Every node of a tree in document order (the order the spy and the keyboard follow). */
export declare function flattenToc(nodes: readonly TocNode[]): TocNode[];
/**
 * Where each heading is relative to the reading band at the top of the viewport (below a sticky header's `offset`): `above` it (read past),
 * `in` it, or `below` it (not reached).
 */
export declare const TOC_HEADING_POSITIONS: readonly ["above", "in", "below"];
/** Where a heading is relative to the reading band, one of {@link TOC_HEADING_POSITIONS}. */
export type TocHeadingPosition = (typeof TOC_HEADING_POSITIONS)[number];
/**
 * The heading the reader is in, from each heading's position (in document order):
 * - the first heading inside the reading band, if any;
 * - otherwise the last heading already scrolled past (its section is still on screen below it);
 * - otherwise null (the reader is above the first heading: nothing is active yet).
 * Unknown positions (a heading the observer has not reported) count as `below`.
 */
export declare function pickActiveHeading(order: readonly string[], positions: ReadonlyMap<string, TocHeadingPosition>): string | null;
/** A heading text as an id (`"Getting started!"` → `"getting-started"`): for headings that have none, so their link has a target. */
export declare function slugifyHeading(text: string): string;
//#endregion