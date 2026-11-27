import { ScrollArea as ScrollArea$1 } from "@kitora/primitives/react";
//#region src/scroll-area.d.ts
/** When the bars are visible; `auto` adds nothing. The thumb fades rather than unmounting, so its size stays measured. */
declare const TYPE_CLASS: {
  readonly auto: "";
  readonly always: "";
  readonly hover: "opacity-0 transition-opacity duration-150 data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none";
  readonly scroll: "opacity-0 transition-opacity duration-150 data-scrolling:opacity-100 motion-reduce:transition-none";
};
type ScrollAreaType = keyof typeof TYPE_CLASS;
type ScrollAreaAxes = "y" | "x" | "both";
type ScrollAreaProps = ScrollArea$1.Root.Props & {
  /** Which scrollbars to render. @default "y" */
  scrollbars?: ScrollAreaAxes;
  /** Fade the edges with content past them. `true` follows `scrollbars`. @default false */
  fade?: boolean | ScrollAreaAxes;
  /** When the bars show. @default "auto" */
  type?: ScrollAreaType;
  /** Classes for the viewport (the scrolling element). */
  viewportClassName?: string;
  /** Wrap the children in the primitives' `Content` part with these classes (`""` for none). */
  contentClassName?: string;
};
/**
 * A scrolling box with thin themed scrollbars over the content in place of the platform's: `ScrollArea` from @kitora/primitives
 * with the viewport, the bars you ask for (`scrollbars`), the corner, optional edge fades (`fade`) and when the bars show (`type`).
 */
declare function ScrollArea({ className, children, scrollbars, fade, type, viewportClassName, contentClassName, ...props }: ScrollAreaProps): import("react/jsx-runtime").JSX.Element;
/** One scrollbar with its thumb, vertical or horizontal; `ScrollArea` draws these, so render one yourself only when composing the parts. */
declare function ScrollBar({ className, orientation, type, keepMounted, ...props }: ScrollArea$1.Scrollbar.Props & {
  /** When the bar shows (see ScrollArea). @default "auto" */
  type?: ScrollAreaType;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ScrollArea, type ScrollAreaProps, ScrollBar };