import { ReactNode } from "react";
//#region src/ui/context-usage.d.ts
/** The default `low` threshold, as a share of `max`: from here the meter reads suboptimal. */
export declare const CONTEXT_USAGE_LOW = 0.7;
/** The default `high` threshold, as a share of `max`: above it the meter reads critical. */
export declare const CONTEXT_USAGE_HIGH = 0.9;
/** Where the used tokens went; each row shows only when it is given. */
export interface ContextUsageBreakdown {
  /** Prompt tokens sent to the model. */
  readonly input?: number;
  /** Tokens the model wrote. */
  readonly output?: number;
  /** Tokens spent on reasoning. */
  readonly reasoning?: number;
  /** Prompt tokens read from the cache. */
  readonly cached?: number;
}
/** What the value text is built from: the rounded percent and the two counts, already formatted. */
export interface ContextUsageValueInfo {
  /** The rounded percent of `max` used, 0 to 100. */
  readonly percent: number;
  /** The used tokens, formatted for the locale ("84,000"). */
  readonly used: string;
  /** The context window, formatted for the locale ("200,000"). */
  readonly max: string;
}
/** Every word ContextUsage shows or reads; pass `labels` to translate any of them. */
export interface ContextUsageLabels {
  /** The trigger's name, before the value ("Context usage"). */
  readonly trigger: string;
  /** The popover's heading ("Context window"). */
  readonly title: string;
  /** The meter's name in the details ("Used"). */
  readonly meter: string;
  /** The value as read aloud and as the meter's aria-valuetext. */
  readonly valueText: (info: ContextUsageValueInfo) => string;
  /** The line under the bar ("84,000 of 200,000 tokens"). */
  readonly tokens: (info: ContextUsageValueInfo) => string;
  /** The breakdown rows' names. */
  readonly input: string;
  readonly output: string;
  readonly reasoning: string;
  readonly cached: string;
  /** The cost row's name ("Cost"). */
  readonly cost: string;
}
/** The English labels. */
export declare const DEFAULT_CONTEXT_USAGE_LABELS: ContextUsageLabels;
/** The trigger's ring and text per size. */
declare const SIZES: {
  readonly sm: {
    readonly ring: 16;
    readonly thickness: 2.5;
    readonly text: "text-[11px]";
  };
  readonly md: {
    readonly ring: 20;
    readonly thickness: 3;
    readonly text: "text-[12px]";
  };
};
/** A class per part, merged after the part's own classes. */
export interface ContextUsageClassNames {
  /** The trigger button. */
  readonly trigger?: string;
  /** The popover panel. */
  readonly content?: string;
  /** The breakdown list. */
  readonly breakdown?: string;
}
export interface ContextUsageProps {
  /** Tokens used so far. */
  readonly used: number;
  /** The model's context window, in tokens. */
  readonly max: number;
  /** Where the used tokens went; each given row is listed in the details. */
  readonly breakdown?: ContextUsageBreakdown;
  /** What the conversation has cost so far, shown in the details through `formatCost`. */
  readonly cost?: number;
  /**
   * Formats `cost`.
   * @default US dollars through `Intl.NumberFormat` (two to four decimals)
   */
  readonly formatCost?: (cost: number) => string;
  /**
   * From this many tokens the meter reads suboptimal.
   * @default 70% of `max`
   */
  readonly low?: number;
  /**
   * Above this many tokens the meter reads critical.
   * @default 90% of `max`
   */
  readonly high?: number;
  /**
   * The trigger's size: a 16px ring with 11px text, or a 20px ring with 12px text.
   * @default "md"
   */
  readonly size?: keyof typeof SIZES;
  /** The locale numbers are formatted in; the runtime's default when unset. */
  readonly locale?: Intl.LocalesArgument;
  /** Words to replace (merged over {@link DEFAULT_CONTEXT_USAGE_LABELS}). */
  readonly labels?: Partial<ContextUsageLabels>;
  /**
   * Which side of the trigger the details open on.
   * @default "top"
   */
  readonly side?: "top" | "bottom";
  /** Whether the details are open (controlled). */
  readonly open?: boolean;
  /**
   * Whether the details start open (uncontrolled).
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the details open or close. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Classes on the trigger. */
  readonly className?: string;
  /**
   * Classes per part.
   * @default {}
   */
  readonly classNames?: ContextUsageClassNames;
  /** Extra content at the end of the details (a link to usage settings, a "compact" action). */
  readonly children?: ReactNode;
}
/** The context window as a compact ring for a composer toolbar, with the details in a popover. */
export declare function ContextUsage({ used, max, breakdown, cost, formatCost, low, high, size, locale, labels: labelOverrides, side, open, defaultOpen, onOpenChange, className, classNames, children }: ContextUsageProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};