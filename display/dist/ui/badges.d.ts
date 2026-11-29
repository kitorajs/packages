import { ComponentProps, ReactNode } from "react";
import { Badge } from "@kitora/ui/badge";
//#region src/ui/badges.d.ts
/** The semantic tones a badge or status dot can take. */
export declare const BADGE_TONES: readonly ["neutral", "info", "success", "warning", "danger", "accent"];
/** A badge tone: one of `BADGE_TONES`. */
export type BadgeTone = (typeof BADGE_TONES)[number];
/** The badge styles: a tinted `soft` fill, a `solid` fill, or an `outline`. */
export declare const BADGE_VARIANTS: readonly ["soft", "solid", "outline"];
/** A badge style: one of `BADGE_VARIANTS`. */
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];
/** The dot colour of each tone: shared by `StatusBadge`'s leading dot and `StatusDot`, so a tone means one colour across the kit. */
export declare const TONE_DOT_CLASS: Readonly<Record<BadgeTone, string>>;
/**
 * The ink of each tone for an icon or a glyph that carries a status (a check list's result icon): the same hue as the
 * tone's dot, one step darker in light mode and lighter in dark mode so it reads at 3:1 or more on the page.
 */
export declare const TONE_INK_CLASS: Readonly<Record<BadgeTone, string>>;
/** ui `Badge`'s `render`: the element (or a function of the props) the badge renders as. */
export type BadgeRender = ComponentProps<typeof Badge>["render"];
/** A class per part of a badge, merged after the part's own classes. `CountBadge` has no icon; its `dot` is the corner dot (the root in that mode). */
export interface BadgeClassNames {
  /** Class for the badge itself. */
  readonly root?: string;
  /** Class for the leading dot (or `CountBadge`'s corner dot). */
  readonly dot?: string;
  /** Class for the box around the icon. */
  readonly icon?: string;
}
export interface StatusBadgeProps {
  /** The label text. */
  readonly children: ReactNode;
  /**
   * The semantic tone, which sets the colours.
   * @default "neutral"
   */
  readonly tone?: BadgeTone;
  /**
   * The style: tinted, solid or outlined.
   * @default "soft"
   */
  readonly variant?: BadgeVariant;
  /**
   * A leading status dot.
   * @default false
   */
  readonly dot?: boolean;
  /**
   * Pulse the dot (a running job, a live stream); respects reduced motion.
   * @default false
   */
  readonly pulse?: boolean;
  /** An icon before the label. */
  readonly icon?: ReactNode;
  /**
   * The badge height and text size.
   * @default "sm"
   */
  readonly size?: "sm" | "md";
  /** Render as another element (`<a href>`, a router link): passed to ui's `Badge`. */
  readonly render?: BadgeRender;
  /** Class for the badge root. */
  readonly className?: string;
  /**
   * A class per part: root, dot, icon.
   * @default {}
   */
  readonly classNames?: BadgeClassNames;
}
/** A read-only status label in a semantic tone and style, with an optional leading dot (pulsing for live states) or icon. */
export declare function StatusBadge({ children, tone, variant, dot, pulse, icon, size, render, className, classNames }: StatusBadgeProps): import("react/jsx-runtime").JSX.Element;
export interface CountBadgeProps {
  /** The number to show. */
  readonly count: number;
  /**
   * Above this the badge reads `max+`.
   * @default 99
   */
  readonly max?: number;
  /**
   * The semantic tone of the solid pill.
   * @default "danger"
   */
  readonly tone?: BadgeTone;
  /**
   * Render at zero too (an inline "0" in a tab); a `corner` or `dot` badge never shows at zero.
   * @default false
   */
  readonly showZero?: boolean;
  /**
   * Pin to the top-right corner of the nearest `relative` parent (a bell, an
   * icon button), smaller and ringed in the page background so it reads as
   * cut out of the icon.
   * @default false
   */
  readonly corner?: boolean;
  /**
   * A plain corner dot with no number ("something new"); implies `corner`.
   * @default false
   */
  readonly dot?: boolean;
  /**
   * Hide from assistive tech: the parent's accessible name already says the
   * count ("Notifications, 3 unread"), so reading the badge would repeat it.
   * @default false
   */
  readonly decorative?: boolean;
  /** Render as another element (a link to the inbox): passed to ui's `Badge`. */
  readonly render?: BadgeRender;
  /** Class for the badge root. */
  readonly className?: string;
  /**
   * A class per part: root, and dot in `dot` mode.
   * @default {}
   */
  readonly classNames?: BadgeClassNames;
}
/**
 * A count: an inline numeric pill, a pill pinned to an icon's corner, or a
 * corner dot. Above `max` shows `max+`. Zero renders nothing unless `showZero`
 * (inline only). The one count badge in Kitora; feedback's bell renders this.
 */
export declare function CountBadge({ count, max, tone, showZero, corner, dot, decorative, render, className, classNames }: CountBadgeProps): import("react/jsx-runtime").JSX.Element | null;
/** One tag in a `TagList`: an id, its label and an optional swatch colour. */
export interface TagItem {
  /** Stable key for the tag; also what `onRemove` hands back. */
  readonly id: string;
  /** The text shown. */
  readonly label: string;
  /** A CSS colour for the swatch (`#22c55e`, `hsl(…)`). */
  readonly color?: string;
}
export interface TagProps {
  /** The tag's label. */
  readonly children: ReactNode;
  /** A CSS colour for the leading swatch (`#22c55e`, `hsl(…)`); no swatch when omitted. */
  readonly color?: string;
  /** Shows a remove button; called with no args. */
  readonly onRemove?: () => void;
  /** Accessible name for remove; default "Remove <children>". */
  readonly removeLabel?: string;
  /** Called when the label is clicked; makes the label a toggle button. */
  readonly onClick?: () => void;
  /** Whether the tag shows as selected (and pressed, when it has `onClick`). */
  readonly selected?: boolean;
  /** Class for the tag root. */
  readonly className?: string;
}
/** A user-facing label with an optional colour swatch, a click action and a remove button. */
export declare function Tag({ children, color, onRemove, removeLabel, onClick, selected, className }: TagProps): import("react/jsx-runtime").JSX.Element;
export interface TagListProps {
  /** The tags to show. */
  readonly tags: readonly TagItem[];
  /** Tags before "+N"; default all. */
  readonly max?: number;
  /** Called when a tag's remove button is pressed, with that tag; shows remove buttons when set. */
  readonly onRemove?: (tag: TagItem) => void;
  /** Class for the list root. */
  readonly className?: string;
}
/** A wrapping list of tags that collapses the ones past `max` into a "+N" item. */
export declare function TagList({ tags, max, onRemove, className }: TagListProps): import("react/jsx-runtime").JSX.Element;
//#endregion