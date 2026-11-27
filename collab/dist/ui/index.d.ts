import { CursorLayer, CursorPointer, CursorPointerProps, LiveCursors, LiveCursorsProps } from "./cursors.js";
import { HISTORY_ROW_STATES, HistoryControls, HistoryControlsProps, HistoryList, HistoryListProps, HistoryPanel, HistoryPanelProps, HistoryRowState, HistoryScrubber, formatClock, rowState } from "./history.js";
import { AVATAR_SIZES, AvatarSize, PeerStatusDot, PresenceAvatar, PresenceAvatarProps, PresenceAvatars, PresenceAvatarsProps, PresenceOverflow, PresenceRoot, PresenceRootProps, STATUS_LABELS, STATUS_TONES } from "./presence.js";
import { FollowBanner, FollowBannerProps, SelectionMark, SelectionMarkProps } from "./selection.js";
//#region src/ui/index.d.ts
/** Compound namespace for the presence parts: `<Presence.Root>`, `<Presence.Avatar>`, `<Presence.Overflow>`, `<Presence.Status>`; `Presence.Stack` is the preset. */
export declare const Presence: {
  readonly Root: typeof PresenceRoot;
  readonly Avatar: typeof PresenceAvatar;
  readonly Overflow: typeof PresenceOverflow;
  readonly Status: typeof PeerStatusDot;
  readonly Stack: typeof PresenceAvatars;
};
/** Compound namespace for the cursor parts; `Cursors.Live` is the preset. */
export declare const Cursors: {
  readonly Layer: typeof CursorLayer;
  readonly Pointer: typeof CursorPointer;
  readonly Live: typeof LiveCursors;
};
/** Compound namespace for the history parts; `HistoryParts.Panel` is the preset. */
export declare const HistoryParts: {
  readonly Controls: typeof HistoryControls;
  readonly Scrubber: typeof HistoryScrubber;
  readonly List: typeof HistoryList;
  readonly Panel: typeof HistoryPanel;
};
//#endregion
export { AVATAR_SIZES, type AvatarSize, CursorLayer, CursorPointer, type CursorPointerProps, FollowBanner, type FollowBannerProps, HISTORY_ROW_STATES, HistoryControls, type HistoryControlsProps, HistoryList, type HistoryListProps, HistoryPanel, type HistoryPanelProps, type HistoryRowState, HistoryScrubber, LiveCursors, type LiveCursorsProps, PeerStatusDot, PresenceAvatar, type PresenceAvatarProps, PresenceAvatars, type PresenceAvatarsProps, PresenceOverflow, PresenceRoot, type PresenceRootProps, STATUS_LABELS, STATUS_TONES, SelectionMark, type SelectionMarkProps, formatClock, rowState };