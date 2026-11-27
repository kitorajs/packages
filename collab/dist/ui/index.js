import { CursorLayer, CursorPointer, LiveCursors } from "./cursors.js";
import { HISTORY_ROW_STATES, HistoryControls, HistoryList, HistoryPanel, HistoryScrubber, formatClock, rowState } from "./history.js";
import { AVATAR_SIZES, PeerStatusDot, PresenceAvatar, PresenceAvatars, PresenceOverflow, PresenceRoot, STATUS_LABELS, STATUS_TONES } from "./presence.js";
import { FollowBanner, SelectionMark } from "./selection.js";
//#region src/ui/index.ts
/** Compound namespace for the presence parts: `<Presence.Root>`, `<Presence.Avatar>`, `<Presence.Overflow>`, `<Presence.Status>`; `Presence.Stack` is the preset. */
const Presence = {
	Root: PresenceRoot,
	Avatar: PresenceAvatar,
	Overflow: PresenceOverflow,
	Status: PeerStatusDot,
	Stack: PresenceAvatars
};
/** Compound namespace for the cursor parts; `Cursors.Live` is the preset. */
const Cursors = {
	Layer: CursorLayer,
	Pointer: CursorPointer,
	Live: LiveCursors
};
/** Compound namespace for the history parts; `HistoryParts.Panel` is the preset. */
const HistoryParts = {
	Controls: HistoryControls,
	Scrubber: HistoryScrubber,
	List: HistoryList,
	Panel: HistoryPanel
};
//#endregion
export { AVATAR_SIZES, CursorLayer, CursorPointer, Cursors, FollowBanner, HISTORY_ROW_STATES, HistoryControls, HistoryList, HistoryPanel, HistoryParts, HistoryScrubber, LiveCursors, PeerStatusDot, Presence, PresenceAvatar, PresenceAvatars, PresenceOverflow, PresenceRoot, STATUS_LABELS, STATUS_TONES, SelectionMark, formatClock, rowState };
