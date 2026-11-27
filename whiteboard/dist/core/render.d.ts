import { Point } from "./geometry.js";
import { DashStyle, Shape } from "./shapes.js";
import { TextMeasurer } from "./text.js";
//#region src/core/render.d.ts
/** SVG attributes of one element, by attribute name. */
export type SvgAttrs = Readonly<Record<string, string | number>>;
/** One SVG element: a primitive, a text block (one tspan per line) or a group. */
export type SvgNode = {
  readonly tag: "rect" | "ellipse" | "path" | "polygon";
  readonly attrs: SvgAttrs;
} | {
  readonly tag: "text";
  readonly attrs: SvgAttrs;
  readonly lines: readonly {
    readonly x: number;
    readonly y: number;
    readonly text: string;
  }[];
} | {
  readonly tag: "g";
  readonly attrs: SvgAttrs;
  readonly children: readonly SvgNode[];
};
/** Inner padding of text inside rects, ellipses and stickies. */
export declare const TEXT_PADDING = 8;
/** `stroke-dasharray` for a dash style, scaled by stroke width. */
export declare function dashArray(dash: DashStyle, strokeWidth: number): string | undefined;
/** The arrowhead triangle at `tip`, pointing away from `from`. */
export declare function arrowHead(from: Point, tip: Point, strokeWidth: number): readonly Point[];
/** The SVG description of one shape: a group carrying rotation and opacity around its body and text. */
export declare function describeShape(s: Shape, measurer?: TextMeasurer): SvgNode;
//#endregion