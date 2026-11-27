import { Box } from "../core/geometry.js";
import { Shape } from "../core/shapes.js";
import { TextMeasurer } from "../core/text.js";
import { SvgAttrs, SvgNode } from "../core/render.js";
import "../index.js";
import { ComponentPropsWithoutRef, ReactNode } from "react";
//#region src/react/canvas.d.ts
/** SVG attribute names as React props: `stroke-width` → `strokeWidth`. */
export declare function reactSvgAttrs(attrs: SvgAttrs): Record<string, string | number>;
/** One SVG description as React elements. */
export declare function SvgNodeView({ node }: {
  /** The SVG description to render. */
  readonly node: SvgNode;
}): ReactNode;
/** The default look of a shape: its core description, text hidden while the editor covers it. */
export declare function DefaultShape({ shape, editing, measurer }: {
  /** The shape to draw. */
  readonly shape: Shape;
  /** Whether the text editor covers the shape, which hides its text. */
  readonly editing: boolean;
  /** Measures text for wrapping. */
  readonly measurer: TextMeasurer;
}): import("react/jsx-runtime").JSX.Element;
export interface WhiteboardCanvasProps extends Omit<ComponentPropsWithoutRef<"svg">, "children"> {
  /** Parts drawn in world coordinates, such as `WhiteboardShapes`, `WhiteboardSelection` and `WhiteboardMarquee`. */
  readonly children?: ReactNode;
}
/**
 * The SVG surface. Children render in world coordinates (the camera transform is applied for them).
 * Pointer capture keeps a drag alive outside the element; touch-action is off so pens and fingers draw.
 */
export declare function WhiteboardCanvas({ children, className, style, ...rest }: WhiteboardCanvasProps): import("react/jsx-runtime").JSX.Element;
/**
 * Every shape in paint order, through the host's renderers where given. Each shape's `<g>` carries
 * `data-shape-id`, `data-kind`, and `data-selected` / `data-locked` / `data-editing` / `data-group`
 * for styling and tests.
 */
export declare function WhiteboardShapes({ className }: {
  /** Class for the `<g>` that holds every shape. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface WhiteboardSelectionProps {
  /**
   * Selection colour (CSS colour): the host's `--wb-accent`, else a blue.
   * @default "var(--wb-accent, #3b82f6)"
   */
  readonly color?: string;
  /** Class for the chrome's `<g>` (the marquee's `<rect>`). */
  readonly className?: string;
}
/**
 * The selection chrome: an outline per selected shape, one frame with eight resize handles and a
 * rotate knob (or two endpoint knobs for a lone line or arrow), and a hover outline. Sizes stay
 * constant on screen at every zoom.
 */
export declare function WhiteboardSelection({ color, className }: WhiteboardSelectionProps): import("react/jsx-runtime").JSX.Element;
/** The rubber band while dragging on empty canvas. */
export declare function WhiteboardMarquee({ color, className }: WhiteboardSelectionProps): import("react/jsx-runtime").JSX.Element | null;
export interface WhiteboardGridProps {
  /**
   * World units between dots.
   * @default 24
   */
  readonly gap?: number;
  /**
   * Dot colour (CSS): the host's `--wb-grid`, else a soft grey.
   * @default "var(--wb-grid, rgb(148 163 184 / 0.45))"
   */
  readonly color?: string;
  /**
   * Whether the grid draws dots or lines.
   * @default "dots"
   */
  readonly variant?: "dots" | "lines";
  /** Class for the grid's background `<div>`. */
  readonly className?: string;
}
/** The infinite grid behind the canvas: a CSS background that follows the camera (no DOM per dot). */
export declare function WhiteboardGrid({ gap, color, variant, className }: WhiteboardGridProps): import("react/jsx-runtime").JSX.Element;
/**
 * The in-place text editor: an HTML textarea laid exactly over the shape being edited (rotation and
 * zoom included). Enter adds a line; ⌘/Ctrl+Enter or Escape or a click away commits.
 */
export declare function WhiteboardTextEditor({ className }: {
  /** Class for the textarea. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The world bounds of every shape, for minimaps and "fit" buttons a host builds. */
export declare function useBoardBounds(): Box[];
//#endregion