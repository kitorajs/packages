import * as React from "react";
//#region src/spoiler.d.ts
/** The button's two texts. */
interface SpoilerLabels {
  /** Shown while closed. @default "Show more" */
  readonly showMore?: React.ReactNode;
  /** Shown while open. @default "Show less" */
  readonly showLess?: React.ReactNode;
}
/**
 * Content cut to `maxHeight` px (default 96) with a fade and a show more / show less button. Controlled (`open`,
 * `onOpenChange`) or uncontrolled (`defaultOpen`); `labels` translates the button; `fade={false}` drops the fade.
 */
declare function Spoiler({ maxHeight, open: openProp, defaultOpen, onOpenChange, labels, fade, className, contentClassName, triggerClassName, children, ...props }: Omit<React.ComponentProps<"div">, "onChange"> & {
  /** The height in px the content is cut to while closed. @default 96 */
  maxHeight?: number;
  /** Whether the whole content shows (controlled). */
  open?: boolean;
  /** Whether the whole content shows at first (uncontrolled). @default false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes it. */
  onOpenChange?: (open: boolean) => void;
  /** The button's texts. @default { showMore: "Show more", showLess: "Show less" } */
  labels?: SpoilerLabels;
  /** Fade out the bottom of the cut content. @default true */
  fade?: boolean;
  /** Classes for the clipped content box. */
  contentClassName?: string;
  /** Classes for the show more / show less button. */
  triggerClassName?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Spoiler, type SpoilerLabels };