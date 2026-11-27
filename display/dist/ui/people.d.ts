import { Presence } from "../core/people.js";
import { ReactNode } from "react";
//#region src/ui/people.d.ts
/** The avatar sizes, smallest first. */
export declare const AVATAR_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
/** An avatar size: one of `AVATAR_SIZES`. */
export type AvatarSize = (typeof AVATAR_SIZES)[number];
/** The person fields the people components read: a name, and an optional image, presence and colour. */
export interface PersonLike {
  /** The person's name; the initials, the fallback colour and the accessible name come from it. */
  readonly name: string;
  /** An image URL; initials show when it is missing or fails to load. */
  readonly src?: string;
  /** A presence state, drawn as a dot on the avatar. */
  readonly presence?: Presence;
  /**
   * The person's own colour (a collaboration cursor colour, any CSS colour). Only `AvatarStack`'s
   * `ringByColor` reads it; the initials fill stays on the avatar palette.
   */
  readonly color?: string;
}
export interface PersonAvatarProps extends PersonLike {
  /**
   * The avatar size.
   * @default "md"
   */
  readonly size?: AvatarSize;
  /**
   * A circle or a rounded square.
   * @default "circle"
   */
  readonly shape?: "circle" | "square";
  /**
   * A ring in the page background, for stacks and avatars on images.
   * @default false
   */
  readonly ring?: boolean;
  /** Colours the ring (any CSS colour) instead of the page background; implies `ring`. */
  readonly ringColor?: string;
  /** Class for the avatar root. */
  readonly className?: string;
}
/** An avatar: the image, or initials on a stable colour when there is none, with an optional presence dot and ring. */
export declare function PersonAvatar({ name, src, presence, size, shape, ring, ringColor, className }: PersonAvatarProps): import("react/jsx-runtime").JSX.Element;
/** A presence dot with its spoken label. */
export declare function PresenceDot({ presence, className }: {
  /** The presence state; sets the colour and the spoken label. */
  readonly presence: Presence;
  /** Class for the dot. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface AvatarStackProps {
  /** The people to show, in order. */
  readonly people: readonly PersonLike[];
  /**
   * Avatars before the `+N` chip.
   * @default 4
   */
  readonly max?: number;
  /**
   * The avatar size.
   * @default "sm"
   */
  readonly size?: AvatarSize;
  /**
   * Names on hover for each avatar.
   * @default true
   */
  readonly tooltips?: boolean;
  /**
   * Presence dots on the stacked avatars; off by default because they crowd an overlap.
   * @default false
   */
  readonly presence?: boolean;
  /**
   * Ring each avatar in the person's colour (collaboration-cursor style): their `color`, or their
   * avatar-palette colour when they have none. Without it the ring is in the page background.
   * @default false
   */
  readonly ringByColor?: boolean;
  /** Rendered after the stack (an "Invite" button). */
  readonly after?: ReactNode;
  /** Class for the stack root. */
  readonly className?: string;
}
/** Overlapping avatars with a `+N` chip whose tooltip lists the rest. */
export declare function AvatarStack({ people, max, size, tooltips, presence, ringByColor, after, className }: AvatarStackProps): import("react/jsx-runtime").JSX.Element;
/** Avatar + name + secondary line, for lists and hover cards. */
export declare function PersonLabel({ person, secondary, size, className }: {
  /** The person to show. */
  readonly person: PersonLike;
  /** A line under the name (a role, an email). */
  readonly secondary?: ReactNode;
  /**
   * The avatar size.
   * @default "sm"
   */
  readonly size?: AvatarSize;
  /** Class for the label root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface PersonCardProps {
  /** The person to show. */
  readonly person: PersonLike;
  /** The line under the name: a handle, an email, a role. */
  readonly secondary?: ReactNode;
  /**
   * Avatar and text scale.
   * @default "md"
   */
  readonly size?: "sm" | "md" | "lg";
  /** Rendered at the end of the row (a role badge, a menu). */
  readonly trailing?: ReactNode;
  /** Makes the whole row a button (pick a person, open a profile). */
  readonly onClick?: () => void;
  /** Class for the row. */
  readonly className?: string;
}
/**
 * A full-width person row: `PersonAvatar` (initials fallback, presence dot),
 * name and a secondary line, an optional trailing slot. With `onClick` the
 * whole row is one button, so it works in pickers and team lists by keyboard.
 */
export declare function PersonCard({ person, secondary, size, trailing, onClick, className }: PersonCardProps): import("react/jsx-runtime").JSX.Element;
//#endregion