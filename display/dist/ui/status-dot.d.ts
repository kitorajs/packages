import { BadgeTone } from "./badges.js";
import { ReactNode } from "react";
//#region src/ui/status-dot.d.ts
/** The status dot sizes, smallest first. */
export declare const STATUS_DOT_SIZES: readonly ["xs", "sm", "md", "lg"];
/** A status dot size: one of `STATUS_DOT_SIZES`. */
export type StatusDotSize = (typeof STATUS_DOT_SIZES)[number];
export interface StatusDotRootProps {
  /**
   * One of `BADGE_TONES`.
   * @default "neutral"
   */
  readonly tone?: BadgeTone | undefined;
  /**
   * A halo that pings outward (a live or running state); still under `prefers-reduced-motion`.
   * @default false
   */
  readonly pulse?: boolean | undefined;
  /**
   * The dot size; the label's text size follows it.
   * @default "sm"
   */
  readonly size?: StatusDotSize | undefined;
  /** The parts: `StatusDot.Indicator` and an optional `StatusDot.Label`. */
  readonly children: ReactNode;
  /** Class for the row. */
  readonly className?: string | undefined;
}
/** The row holding an indicator and an optional label; shares tone, pulse and size with its parts and exposes them as `data-tone`, `data-pulse`, `data-size`. */
declare function StatusDotRoot({ tone, pulse, size, children, className }: StatusDotRootProps): import("react/jsx-runtime").JSX.Element;
export interface StatusDotIndicatorProps {
  /** The spoken status when no visible label says it: the dot becomes `role="img"` with this `aria-label`. Omit it next to a `StatusDot.Label`. */
  readonly label?: string | undefined;
  /** Class for the dot. */
  readonly className?: string | undefined;
  /** The ping halo behind the dot when pulsing. */
  readonly haloClassName?: string | undefined;
}
/** The dot. Decorative (`aria-hidden`) unless given a `label`. */
declare function StatusDotIndicator({ label, className, haloClassName }: StatusDotIndicatorProps): import("react/jsx-runtime").JSX.Element;
/** Visible text beside the dot, sized with the root. */
declare function StatusDotLabel({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
/** A class per part of the `StatusDot` preset, merged after the part's own classes. */
export interface StatusDotClassNames {
  /** Class for the row. */
  readonly root?: string;
  /** Class for the dot. */
  readonly indicator?: string;
  /** Class for the pulse halo. */
  readonly halo?: string;
  /** Class for the label. */
  readonly label?: string;
}
export interface StatusDotProps {
  /**
   * One of `BADGE_TONES`.
   * @default "neutral"
   */
  readonly tone?: BadgeTone;
  /**
   * Whether a halo pings outward (a live or running state); still under `prefers-reduced-motion`.
   * @default false
   */
  readonly pulse?: boolean;
  /**
   * The dot size; the label's text size follows it.
   * @default "sm"
   */
  readonly size?: StatusDotSize;
  /** Visible text beside the dot. Without it, give `label` so the dot is announced. */
  readonly children?: ReactNode;
  /** The spoken status of a standalone dot (no `children`). */
  readonly label?: string;
  /** Class for the row. */
  readonly className?: string;
  /** A class per part: root, indicator, halo, label. */
  readonly classNames?: StatusDotClassNames;
}
/** The preset: Root › Indicator (spoken when standalone) › Label. Built only from the public parts. */
declare function StatusDotPreset({ tone, pulse, size, children, label, className, classNames }: StatusDotProps): import("react/jsx-runtime").JSX.Element;
/** A coloured dot for a general status (a service up, a job running, a build failed), with a visible label or a spoken one. Compose your own from `StatusDot.Root`, `Indicator` and `Label`. */
export declare const StatusDot: typeof StatusDotPreset & {
  Root: typeof StatusDotRoot;
  Indicator: typeof StatusDotIndicator;
  Label: typeof StatusDotLabel;
};
//#endregion
export {};