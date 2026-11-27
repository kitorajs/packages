import { Peer, PresenceStatus } from "../core/model.js";
import { CSSProperties, ComponentProps, ReactNode } from "react";
import { BadgeTone } from "@kitora/display";
//#region src/ui/presence.d.ts
/** Avatar sizes in px. Canonical list. */
export declare const AVATAR_SIZES: {
  readonly xs: 20;
  readonly sm: 24;
  readonly md: 28;
};
/** An avatar size: `xs` (20px), `sm` (24px) or `md` (28px). */
export type AvatarSize = keyof typeof AVATAR_SIZES;
/** Human words for each status (tooltips, screen readers). */
export declare const STATUS_LABELS: { readonly [S in PresenceStatus]: string; };
/**
 * Each activity status as one of display's tones, so the dot is display's `StatusDot` and a status
 * means the same colour as a badge in that tone. These are activity states (is the peer typing or
 * gone quiet), not chat presence, so the dot is display's general `StatusDot` rather than its
 * `PresenceDot`, whose spoken words (Online / Away / Do not disturb) would mislabel "idle".
 */
export declare const STATUS_TONES: { readonly [S in PresenceStatus]: BadgeTone; };
/**
 * The status dot alone (also used in lists): display's `StatusDot` parts, decorative, because the
 * avatar's name or the row's visible label already says the status. `data-status` stays on the
 * outer span for host styling.
 */
export declare function PeerStatusDot({ status, className }: {
  /** The status the dot's colour shows. */
  readonly status: PresenceStatus;
  /** Class on the dot's wrapper (size and position). */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Props of {@link PresenceRoot}. */
export interface PresenceRootProps extends ComponentProps<"div"> {
  /**
   * Accessible name of the list.
   * @default "People here"
   */
  readonly label?: string;
}
/** The stack's container: a labelled list with overlapping children. */
export declare function PresenceRoot({ label, className, children, ...rest }: PresenceRootProps): import("react/jsx-runtime").JSX.Element;
/** Props of {@link PresenceAvatar}. */
export interface PresenceAvatarProps {
  /** The client the avatar shows. */
  readonly peer: Peer<unknown>;
  /**
   * The avatar's size.
   * @default "sm"
   */
  readonly size?: AvatarSize;
  /** Clicking follows this peer (omitted = not clickable). */
  readonly onSelect?: (peer: Peer<unknown>) => void;
  /**
   * Whether to draw the "being followed" ring.
   * @default false
   */
  readonly following?: boolean;
  /**
   * Whether to show the status dot.
   * @default true
   */
  readonly showStatus?: boolean;
  /**
   * Words for each status in the tooltip and accessible name; pass your own to translate.
   * @default `STATUS_LABELS`
   */
  readonly statusLabels?: { readonly [S in PresenceStatus]: string; };
  /** Class on the avatar. */
  readonly className?: string;
  /** Merged onto the avatar (stack order: earlier avatars sit on top through `zIndex`). */
  readonly style?: CSSProperties;
  /** Replace the face (an emoji, a custom image). */
  readonly children?: ReactNode;
}
/** One avatar: initials (or image) on the peer's colour, a status dot, a name tooltip. */
export declare function PresenceAvatar({ peer, size, onSelect, following, showStatus, statusLabels, className, style, children }: PresenceAvatarProps): import("react/jsx-runtime").JSX.Element;
/** The "+N" chip after the visible avatars. */
export declare function PresenceOverflow({ peers, size, className }: {
  /** The clients not shown as avatars; their names go in the chip's label. Nothing renders when empty. */
  readonly peers: readonly Peer<unknown>[];
  /**
   * The chip's size, matching the avatars.
   * @default "sm"
   */
  readonly size?: AvatarSize;
  /** Class on the chip. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Props of {@link PresenceAvatars}. */
export interface PresenceAvatarsProps {
  /**
   * Avatars shown before the overflow chip.
   * @default 4
   */
  readonly max?: number;
  /**
   * The avatars' size.
   * @default "sm"
   */
  readonly size?: AvatarSize;
  /**
   * Whether to include yourself.
   * @default true
   */
  readonly includeSelf?: boolean;
  /** Follow on click (others only). */
  readonly onFollow?: (peer: Peer<unknown>) => void;
  /**
   * The client id being followed, for its ring.
   * @default null
   */
  readonly followingId?: string | null;
  /** The people to draw. Default: everyone in the {@link CollabProvider}'s room (tabs of one user collapse). Pass your own list to render without a provider. */
  readonly peers?: readonly Peer<unknown>[];
  /** Accessible name of the list (default "People here"). */
  readonly label?: string;
  /** Words for each status, passed to each {@link PresenceAvatar} (which defaults them to {@link STATUS_LABELS}). */
  readonly statusLabels?: { readonly [S in PresenceStatus]: string; };
  /** Replace one avatar; `props` are what the preset would pass to {@link PresenceAvatar} (spread them onto it to keep the defaults). */
  readonly renderAvatar?: (peer: Peer<unknown>, props: PresenceAvatarProps) => ReactNode;
  /** Class on the list root. */
  readonly className?: string;
  /** Classes for each part: the `root`, each `avatar` and the `overflow` chip. */
  readonly classNames?: {
    readonly root?: string;
    readonly avatar?: string;
    readonly overflow?: string;
  };
}
/** The preset: one avatar per person in the room (tabs collapse), status dots, overflow, click-to-follow. Built only from the parts above. */
export declare function PresenceAvatars({ max, size, includeSelf, onFollow, followingId, peers: given, label, statusLabels, renderAvatar, className, classNames }: PresenceAvatarsProps): import("react/jsx-runtime").JSX.Element;
//#endregion