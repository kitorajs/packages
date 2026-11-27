import { ActivityEvent, ChatUser } from "../core/model.js";
import { ReactNode } from "react";
//#region src/ui/activity.d.ts
export interface ActivityFeedProps {
  /** The events to show, in any order; the feed groups them by day. */
  readonly events: readonly ActivityEvent[];
  /** The people the events name, looked up by `actorId` for names and avatars. */
  readonly users: readonly ChatUser[];
  /** Kinds offered as filter chips, with their labels; omit to hide the filter. */
  readonly kinds?: readonly {
    readonly id: string;
    readonly label: string;
  }[];
  /** An icon per event kind, drawn on the rail instead of the avatar badge. */
  readonly icon?: (event: ActivityEvent) => ReactNode;
  /** Called when a row is clicked, with its event; rows become buttons when set. */
  readonly onSelect?: (event: ActivityEvent) => void;
  /** The reference time for day headings, in epoch milliseconds (tests and demos pin it). */
  readonly now?: number;
  /** Classes for the feed's root element. */
  readonly className?: string;
  /** The kind filter (controlled, `null` = all, with `onKindChange`); uncontrolled from `defaultKind` when omitted. */
  readonly kind?: string | null;
  /** The kind filter it starts with when uncontrolled; `null` shows every kind. @default null */
  readonly defaultKind?: string | null;
  /** Called when the kind filter changes, with the kind id or `null` for all. */
  readonly onKindChange?: (kind: string | null) => void;
}
/** A feed of activity events under day headings on a timeline rail, with optional kind filter chips. Takes plain data, no chat store. */
export declare function ActivityFeed({ events, users, kinds, icon, onSelect, now, className, kind: kindProp, defaultKind, onKindChange }: ActivityFeedProps): import("react/jsx-runtime").JSX.Element;
//#endregion