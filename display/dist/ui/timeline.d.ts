import { ReactNode } from "react";
//#region src/ui/timeline.d.ts
/** The timeline dot tones, matching the badge tones. */
export declare const TIMELINE_TONES: readonly ["neutral", "info", "success", "warning", "danger", "accent"];
/** A timeline dot tone: one of `TIMELINE_TONES`. */
export type TimelineTone = (typeof TIMELINE_TONES)[number];
/** The timeline densities: `default`, or `compact` for activity feeds. */
export declare const TIMELINE_DENSITIES: readonly ["default", "compact"];
/** A timeline density: one of `TIMELINE_DENSITIES`. */
export type TimelineDensity = (typeof TIMELINE_DENSITIES)[number];
/** One event of a `Timeline`: a title, and an optional time, icon, tone, actor, body and group. */
export interface TimelineEvent {
  /** Stable key for the event. */
  readonly id: string;
  /** What happened. */
  readonly title: ReactNode;
  /** When it happened; drawn relative to `now` when the timeline has one, else as `timeLabel` or a short date-time. */
  readonly time?: Date;
  /** Overrides the drawn time text. */
  readonly timeLabel?: string;
  /** An icon in the dot instead of the plain dot. */
  readonly icon?: ReactNode;
  /** The dot's tone. */
  readonly tone?: TimelineTone;
  /** Who did it, before the title (an avatar + name node). */
  readonly actor?: ReactNode;
  /** Detail under the title: a message, a diff summary, a card. */
  readonly body?: ReactNode;
  /** Group heading this event falls under (e.g. "Today"); consecutive equal groups share one heading. */
  readonly group?: string;
}
/** A class per part of the `Timeline` preset, merged after the part's own classes. */
export interface TimelineClassNames {
  /** Class for the timeline frame. */
  readonly root?: string;
  /** Class for each group heading. */
  readonly heading?: string;
  /** Class for each item. */
  readonly item?: string;
  /** Class for each dot. */
  readonly dot?: string;
  /** Class for each title row. */
  readonly title?: string;
  /** Class for each time. */
  readonly time?: string;
  /** Class for each body. */
  readonly body?: string;
}
export interface TimelineRootProps {
  /** The groups: `Timeline.Group`s. */
  readonly children: ReactNode;
  /** "Now" for relative times; omit to draw absolute times (SSR-stable). */
  readonly now?: Date;
  /**
   * Smaller dots and tighter rows for activity feeds.
   * @default "default"
   */
  readonly density?: TimelineDensity;
  /** Class for the timeline frame. */
  readonly className?: string;
}
declare function TimelineRoot({ children, now, density, className }: TimelineRootProps): import("react/jsx-runtime").JSX.Element;
export interface TimelineGroupProps {
  /** The items: `Timeline.Item`s. */
  readonly children: ReactNode;
  /** The heading; omit for an unheaded list (then `label` names it). */
  readonly name?: string | undefined;
  /**
   * Accessible name of the list when there is no `name`.
   * @default "Timeline"
   */
  readonly label?: string;
  /** Class for the group section. */
  readonly className?: string;
  /** Class for the heading. */
  readonly headingClassName?: string | undefined;
}
/** A heading and the ordered list of its items; consecutive groups are spaced apart. */
declare function TimelineGroup({ children, name, label, className, headingClassName }: TimelineGroupProps): import("react/jsx-runtime").JSX.Element;
export interface TimelineItemProps {
  /** The item's parts: `Timeline.Dot` then `Timeline.Content`. */
  readonly children: ReactNode;
  /**
   * Draw the rail down to the next item; pass false on the last.
   * @default true
   */
  readonly connector?: boolean;
  /**
   * The item's tone, exposed as `data-tone`.
   * @default "neutral"
   */
  readonly tone?: TimelineTone;
  /** Class for the `<li>`. */
  readonly className?: string;
}
declare function TimelineItem({ children, connector, tone, className }: TimelineItemProps): import("react/jsx-runtime").JSX.Element;
declare function TimelineDot({ icon, tone, className }: {
  readonly icon?: ReactNode;
  readonly tone?: TimelineTone;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
export interface TimelineContentProps {
  /** What happened. */
  readonly title: ReactNode;
  /** Who did it, before the title (an avatar + name node). */
  readonly actor?: ReactNode;
  /** The time part (usually `<Timeline.Time>`), right-aligned on the title row. */
  readonly time?: ReactNode;
  /** Detail under the title: a message, a diff summary, a card. */
  readonly children?: ReactNode;
  /** Class for the content box. */
  readonly className?: string;
  /** Class for the title row. */
  readonly titleClassName?: string | undefined;
  /** Class for the body. */
  readonly bodyClassName?: string | undefined;
}
declare function TimelineContent({ title, actor, time, children, className, titleClassName, bodyClassName }: TimelineContentProps): import("react/jsx-runtime").JSX.Element;
/** A `<time>`: relative to the root's `now` when it has one, else absolute; the absolute form is the tooltip. */
declare function TimelineTime({ time, label, className }: {
  readonly time?: Date | undefined;
  readonly label?: string | undefined;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
export interface TimelineProps extends Omit<TimelineRootProps, "children"> {
  /** The events, in display order; consecutive events with the same `group` share one heading. */
  readonly events: readonly TimelineEvent[];
  /** Accessible name of an unheaded list. */
  readonly label?: string;
  /** A class per part: root, heading, item, dot, title, time, body. */
  readonly classNames?: TimelineClassNames;
  /** Draw one event's content yourself (inside its `Timeline.Item`, after the dot). */
  readonly renderEvent?: (event: TimelineEvent) => ReactNode;
}
/** The preset: events grouped by `group`, each an Item with its Dot and Content › Time. Built only from the public parts. */
declare function TimelinePreset({ events, label, classNames, renderEvent, className, ...root }: TimelineProps): import("react/jsx-runtime").JSX.Element;
/** A vertical list of events on a rail, grouped under headings, with times absolute or relative to `now`. Compose your own from `Timeline.Root`, `Group`, `Item`, `Dot`, `Content` and `Time`. */
export declare const Timeline: typeof TimelinePreset & {
  Root: typeof TimelineRoot;
  Group: typeof TimelineGroup;
  Item: typeof TimelineItem;
  Dot: typeof TimelineDot;
  Content: typeof TimelineContent;
  Time: typeof TimelineTime;
};
//#endregion
export {};