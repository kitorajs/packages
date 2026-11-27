import { FeedbackTone } from "./alerts.js";
import { ReactNode } from "react";
//#region src/ui/progress.d.ts
/** The fill colour of a progress indicator: a feedback tone, or `default` (the brand colour). */
export type ProgressTone = FeedbackTone | "default";
/** The fill colour per tone, shared by the linear bar and the Meter's indicator. */
export declare const PROGRESS_TONE_BAR: { readonly [T in ProgressTone]: string; };
/** The arc colour per tone, shared by `CircularProgress` and `Meter.Ring`. */
export declare const PROGRESS_TONE_STROKE: { readonly [T in ProgressTone]: string; };
/** Track heights per size, shared by the linear bar and the Meter's track. */
export declare const LINEAR_PROGRESS_SIZES: {
  readonly xs: "h-0.5";
  readonly sm: "h-1";
  readonly md: "h-1.5";
  readonly lg: "h-2.5";
};
/** A class per part of a progress indicator, merged after the part's own classes. */
export interface ProgressClassNames {
  readonly root?: string;
  readonly label?: string;
  readonly value?: string;
  readonly track?: string;
  readonly bar?: string;
  readonly buffer?: string;
}
export interface LinearProgressProps {
  /** Omit for indeterminate. */
  readonly value?: number;
  /**
   * The value at an empty bar.
   * @default 0
   */
  readonly min?: number;
  /**
   * The value at a full bar.
   * @default 100
   */
  readonly max?: number;
  /** A lighter second bar (buffered media, queued uploads). */
  readonly buffer?: number;
  /**
   * The bar's colour.
   * @default "default"
   */
  readonly tone?: ProgressTone;
  /**
   * The track height: `xs` 2px, `sm` 4px, `md` 6px, `lg` 10px.
   * @default "sm"
   */
  readonly size?: keyof typeof LINEAR_PROGRESS_SIZES;
  /** Accessible name; also shown above the bar with the percent when `showValue` is set. */
  readonly label?: string;
  /**
   * Whether the label and the percent (or `valueText`) show above the bar; needs a `label`.
   * @default false
   */
  readonly showValue?: boolean;
  /** Text on the right instead of the percent ("3 of 12", "32 s left"). */
  readonly valueText?: string;
  /** Classes on the root. */
  readonly className?: string;
  /**
   * A class per part (root, label, value, track, bar, buffer).
   * @default {}
   */
  readonly classNames?: ProgressClassNames;
}
/** A horizontal progress bar: determinate with an optional buffer, or an indeterminate sweep when `value` is omitted. */
export declare function LinearProgress({ value, min, max, buffer, tone, size, label, showValue, valueText, className, classNames }: LinearProgressProps): import("react/jsx-runtime").JSX.Element;
export interface ProgressSectionProps {
  /** This section's amount, in the root's `min..max` units. */
  readonly value: number;
  /**
   * The section's colour.
   * @default "default"
   */
  readonly tone?: ProgressTone;
  /** Names the section in the aria-valuetext and the legend. */
  readonly label?: string;
  /** Classes on the section's bar. */
  readonly className?: string;
}
interface SectionPlacement {
  /** Where the bar starts and how wide it is, both in percent of the track (clamped so the stack never passes the end). */
  readonly start: number;
  readonly width: number;
}
/** One coloured share of a `SectionedProgress.Root`'s track; only meaningful as a child of the root, which places it. */
declare function ProgressSection({ tone, label, className }: ProgressSectionProps): import("react/jsx-runtime").JSX.Element;
/** Places each section along a `min..max` track: its start is the sum of the ones before it; anything past the end is cut. */
export declare function sectionPlacements(values: readonly number[], min?: number, max?: number): SectionPlacement[];
export interface ProgressRootProps {
  /**
   * The value at an empty track.
   * @default 0
   */
  readonly min?: number;
  /**
   * The value at a full track.
   * @default 100
   */
  readonly max?: number;
  /**
   * The track height: `xs` 2px, `sm` 4px, `md` 6px, `lg` 10px.
   * @default "sm"
   */
  readonly size?: keyof typeof LINEAR_PROGRESS_SIZES;
  /** Accessible name; shown above the track with the total when `showValue` is set. */
  readonly label?: string;
  /**
   * Whether the label and the total percent (or `valueText`) show above the track; needs a `label`.
   * @default false
   */
  readonly showValue?: boolean;
  /** Text on the right instead of the total percent. */
  readonly valueText?: string;
  /**
   * Whether a row of swatches with each section's label and percent shows under the track (hidden from assistive tech: the aria-valuetext already lists them).
   * @default false
   */
  readonly showLegend?: boolean;
  /** What a screen reader hears; default each labelled section and its percent, then the total ("Done 45%, In review 15%, 60% total"). */
  readonly getAriaValueText?: (sections: readonly {
    readonly label?: string;
    readonly value: number;
    readonly percent: number;
  }[], total: number) => string;
  /** Classes on the root. */
  readonly className?: string;
  /**
   * A class per part (root, label, value, track, legend).
   * @default {}
   */
  readonly classNames?: Pick<ProgressClassNames, "root" | "label" | "value" | "track"> & {
    readonly legend?: string;
  };
  /** `SectionedProgress.Section` elements (directly or in fragments); other children render inside the track after them. */
  readonly children?: ReactNode;
}
/** The track of a sectioned progress bar: one `role="progressbar"` whose value is the sum of its `SectionedProgress.Section` children. */
declare function ProgressSectionsRoot({ min, max, size, label, showValue, valueText, showLegend, getAriaValueText, className, classNames, children }: ProgressRootProps): import("react/jsx-runtime").JSX.Element;
/**
 * `SectionedProgress.Root` with `SectionedProgress.Section` children: a progress bar split into sections whose values add up to the root's value.
 * `LinearProgress` stays the single-bar preset.
 */
export declare const SectionedProgress: {
  Root: typeof ProgressSectionsRoot;
  Section: typeof ProgressSection;
};
export interface CircularProgressProps {
  /** The current value; omit for an indeterminate spinning arc. */
  readonly value?: number;
  /**
   * The value at an empty ring.
   * @default 0
   */
  readonly min?: number;
  /**
   * The value at a full ring.
   * @default 100
   */
  readonly max?: number;
  /**
   * Diameter, px.
   * @default 40
   */
  readonly size?: number;
  /**
   * Stroke width, px.
   * @default 4
   */
  readonly thickness?: number;
  /**
   * The arc's colour.
   * @default "default"
   */
  readonly tone?: ProgressTone;
  /** Accessible name of the progress bar. */
  readonly label?: string;
  /**
   * Whether the percent (or `children`) is drawn in the middle.
   * @default false
   */
  readonly showValue?: boolean;
  /**
   * `Intl.NumberFormat` options for the value (the primitive's `format`): the middle text and the aria-valuetext both become the formatted value. Without it both are
   * the rounded percent of the range.
   */
  readonly format?: Intl.NumberFormatOptions;
  /** The locale `format` formats with (default the runtime's). */
  readonly locale?: Intl.LocalesArgument;
  /** What a screen reader hears for the value (the primitive's `getAriaValueText`); default the same text the middle shows. */
  readonly getAriaValueText?: (formattedValue: string | null, value: number | null) => string;
  /** Content for the middle of the ring (an icon, a count); `showValue` draws the value instead. */
  readonly children?: ReactNode;
  /** Classes on the root. */
  readonly className?: string;
  /**
   * A class per part (root, track, bar, value).
   * @default {}
   */
  readonly classNames?: Pick<ProgressClassNames, "root" | "track" | "bar" | "value">;
}
/** The svg drawing of a ring: the circle attributes both the track and the arc share, and the dash that leaves `percent` of the arc painted. */
export interface RingGeometry {
  readonly arc: {
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
    readonly fill: "none";
    readonly strokeWidth: number;
  };
  readonly dash: {
    readonly strokeLinecap: "round";
    readonly strokeDasharray: number;
    readonly strokeDashoffset: number;
  };
}
/**
 * One ring drawing for `CircularProgress` and `Meter.Ring`, so a meter ring and a progress ring of the same size and thickness are the same
 * picture: a circle of radius `(size - thickness) / 2` centred in a `size` box, painted by a dash of the circumference offset by the unpainted share. The svg is
 * turned -90deg by the caller so the arc starts at 12 o'clock. Computed by `arcGeometry` from `@kitora/charts/core` with a full sweep, so a `GaugeChart` of the
 * same size and thickness draws the same arc.
 */
export declare function ringGeometry(size: number, thickness: number, percent: number): RingGeometry;
/**
 * A ring on ui's `ProgressRoot`: the root is the primitive's `role="progressbar"` (aria-valuenow / min / max, aria-valuetext, `format`,
 * `locale`, `data-progressing` / `data-complete` / `data-indeterminate`), the fill is its `ProgressIndicator` rendered as the svg arc, and the middle text is its
 * `ProgressValue`. Indeterminate (no `value`) draws a spinning quarter arc instead, as it always did.
 */
export declare function CircularProgress({ value, min, max, size, thickness, tone, label, showValue, format, locale, getAriaValueText, children, className, classNames }: CircularProgressProps): import("react/jsx-runtime").JSX.Element;
/** Diameters per spinner size, px. */
export declare const SPINNER_SIZES: {
  readonly xs: 12;
  readonly sm: 16;
  readonly md: 20;
  readonly lg: 28;
};
export interface SpinnerProps {
  /**
   * The diameter: `xs` 12px, `sm` 16px, `md` 20px, `lg` 28px.
   * @default "sm"
   */
  readonly size?: keyof typeof SPINNER_SIZES;
  /**
   * `ring` is the classic arc, `dots` three pulsing dots for inline "typing" states.
   * @default "ring"
   */
  readonly variant?: "ring" | "dots";
  /**
   * Accessible name of the `role="status"` spinner.
   * @default "Loading"
   */
  readonly label?: string;
  /** Classes on the spinner, which draws in `currentColor`. */
  readonly className?: string;
}
/** An indeterminate loading indicator for a button, a row or an inline wait: a spinning ring or three pulsing dots. */
export declare function Spinner({ size, variant, label, className }: SpinnerProps): import("react/jsx-runtime").JSX.Element;
/** Corner radius per `Skeleton` shape; `md` (the default) names none, so ui's skeleton keeps the design language's corner (Kitora's is `rounded-md`). */
declare const SKELETON_ROUNDED: {
  readonly sm: "rounded-sm";
  readonly md: "";
  readonly full: "rounded-full";
};
/**
 * The opt-in `animation="wave"`: the pulse is switched off and a soft light band sweeps across the block on its `::after`, so the markup is the
 * same element. The sweep is the shared `enter` keyframe (@kitora/primitives/styles.css), looped from -100% to 100% the way ui's indeterminate progress bar
 * sweeps, with no keyframe of its own; it runs from the inline start, so it is mirrored under `rtl:`, and under reduced motion the band is not drawn at all. The band's
 * colour is the skeleton slot's `wave` (`--dk-skeleton-wave`, Kitora's background at 60%).
 */
declare const SKELETON_ANIMATION: {
  readonly pulse: "";
  readonly wave: "relative overflow-hidden animate-none after:absolute after:inset-0 after:bg-linear-to-r after:from-transparent after:via-[color:var(--dk-skeleton-wave,color-mix(in_oklab,var(--background)_60%,transparent))] after:to-transparent after:animate-in after:[--tw-animation-duration:1.6s] after:[--tw-animation-iteration-count:infinite] after:[--tw-ease:ease-in-out] after:[--tw-enter-translate-x:-100%] after:[transform:translateX(100%)] rtl:after:[--tw-enter-translate-x:100%] rtl:after:[transform:translateX(-100%)] motion-reduce:after:hidden";
  readonly none: "animate-none";
};
export interface SkeletonProps {
  /** Classes on the block; size a bare block with them (`h-4 w-32`). */
  readonly className?: string;
  /**
   * The corner: `sm`, `full` (a circle or pill), or `md`, which keeps the design language's corner.
   * @default "md"
   */
  readonly rounded?: keyof typeof SKELETON_ROUNDED;
  /**
   * `pulse` fades the block; `wave` sweeps a light band across it; `none` keeps it still. Every one is still under reduced motion.
   * @default "pulse"
   */
  readonly animation?: keyof typeof SKELETON_ANIMATION;
  /**
   * With `children`: whether the real content is still loading. While it is, the children render `invisible` inside the placeholder, so the block
   * takes exactly their size, and the placeholder is `aria-busy`; once false, the children render alone. Without children, false renders nothing.
   * @default true
   */
  readonly loading?: boolean;
  /** The real content the placeholder stands in for; the block sizes itself to it. */
  readonly children?: ReactNode;
}
/**
 * A block placeholder; size it with classes, or wrap the real content and switch `loading` off when it arrives. Renders ui's `Skeleton` primitive (the pulse and
 * the muted fill), still under reduced motion. A bare block is hidden from assistive tech (wrap a set in `SkeletonGroup` so "Loading" is spoken once); a wrapping
 * one is `aria-busy` with its content hidden (`visibility: hidden` takes it out of the accessibility tree and the tab order).
 */
export declare function Skeleton({ className, rounded, animation, loading, children }: SkeletonProps): import("react/jsx-runtime").JSX.Element | null;
/** Lines of text; the last one is shorter, the way a real paragraph ends. */
export declare function SkeletonText({ lines, animation, className }: {
  /**
   * How many lines to draw.
   * @default 3
   */
  readonly lines?: number;
  /** The lines' animation, as on {@link Skeleton}. */
  readonly animation?: SkeletonProps["animation"];
  /** Classes on the wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Wraps skeletons as one busy region so assistive tech hears "Loading" once, not every block. */
export declare function SkeletonGroup({ label, children, className }: {
  /**
   * What assistive tech hears for the whole group.
   * @default "Loading"
   */
  readonly label?: string;
  /** The skeletons. */
  readonly children: ReactNode;
  /** Classes on the wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};