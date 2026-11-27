import { EventColor } from "../core/model.js";
import "../core/index.js";
//#region src/ui/styles.d.ts
/** The Tailwind classes one event colour draws with: tile, solid bar, progress track, dot and text. */
export interface ColorClasses {
  /** Soft tile with a coloured left border (time grid, timeline). */
  readonly tile: string;
  /** Solid fill (all-day bars, Gantt bars). */
  readonly solid: string;
  /** Faded fill behind a Gantt bar's progress. */
  readonly track: string;
  readonly dot: string;
  /** Text / icon fill in the colour (milestone diamonds). */
  readonly fg: string;
}
/** The classes for each event colour, light and dark. */
export declare const COLOR_CLASSES: Record<EventColor, ColorClasses>;
/** The colour an event or task without `color` draws in. */
export declare const DEFAULT_COLOR: EventColor;
/** The classes for an event colour, or for {@link DEFAULT_COLOR} when unset. */
export declare function colorOf(color: EventColor | undefined): ColorClasses;
/** Focus ring every interactive surface in the kit uses. */
export declare const FOCUS_RING = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";
/**
 * The calendar toolbar's outlined, small look (the ui Button `outline` / `sm` surface) for
 * collections' `ToolbarButton`. Give it to any extra button a host puts in the row so Today,
 * Previous, Next and that button match: `<ToolbarButton className={CALENDAR_TOOLBAR_BUTTON_CLASS}>`.
 */
export declare const CALENDAR_TOOLBAR_BUTTON_CLASS = "rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground shadow-[0_1px_1px_0_rgb(0_0_0/0.03)] hover:border-border-strong hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";
//#endregion