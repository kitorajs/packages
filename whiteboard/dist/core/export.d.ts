import { Box } from "./geometry.js";
import { Shape } from "./shapes.js";
import { BoardDoc } from "./doc.js";
import { TextMeasurer } from "./text.js";
import { SvgNode } from "./render.js";
//#region src/core/export.d.ts
/** Options for SVG export: which shapes, padding, background, text measuring and a custom shape description. */
export interface SvgExportOptions {
  /** Only these shape ids (the selection); every shape when omitted. */
  readonly ids?: ReadonlySet<string>;
  /** Margin around the content, in world units. */
  readonly padding?: number;
  /** Page colour behind the drawing; transparent when omitted. */
  readonly background?: string;
  readonly measurer?: TextMeasurer;
  /** Swap how a shape is described (custom kinds or looks); return null to use the default. */
  readonly describe?: (shape: Shape) => SvgNode | null;
}
/** One SVG node as markup. */
export declare function nodeToSvg(node: SvgNode): string;
/** The world box an export covers (content bounds plus padding), or null for an empty board. */
export declare function exportBounds(shapes: readonly Shape[], padding?: number): Box | null;
/** The board as a standalone SVG document. An empty board gives a 1×1 empty SVG. */
export declare function exportSvg(doc: BoardDoc, options?: SvgExportOptions): string;
//#endregion