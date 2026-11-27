//#region src/dom/styles.d.ts
/** Marks the preview wrapper; its value is the content kind (`clone` | `custom`). Declared here so the stylesheet and `preview.ts` share it. */
export declare const PREVIEW_ATTR = "data-dnd-preview";
/** Set on the root element while a press or drag is live (`pending` | `dragging`). */
export declare const ROOT_STATE_ATTR = "data-dnd-active";
/** Set on the source element while it is pressed or dragged: `pending` | `dragging`. */
export declare const SOURCE_STATE_ATTR = "data-dnd-source";
/** Set on a touch source during the long-press hold (D11): style it to show the hold is registering. */
export declare const PRESSING_ATTR = "data-dnd-pressing";
/** Set on the target element the drag is over; its value is the drop position. */
export declare const OVER_ATTR = "data-dnd-over";
/** Adds the base rules to `doc` once; a no-op on a server. */
export declare function ensureBaseStyle(doc?: Document | null): void;
/** Set on the source while a clone preview stands in for it (D22): it stays in the list as the placeholder. Value: the feedback mode. */
export declare const PLACEHOLDER_ATTR = "data-dnd-placeholder";
/** `PLACEHOLDER_ATTR`'s value while a clone drag is over another list (D38): the placeholder is hidden so its list can close up. */
export declare const PLACEHOLDER_AWAY = "away";
/** Set on items that are shifting to make room (D71); the presentation style gives them a `translate` transition. */
export declare const SHIFTING_ATTR = "data-dnd-shifting";
/** Set on an item for a moment after it lands (D74): `motion` animates a highlight, `static` shows it without motion. */
export declare const LANDED_ATTR = "data-dnd-landed";
/** Marks the drop indicator element; its `data-position` is the drop position. */
export declare const INDICATOR_ATTR = "data-dnd-indicator";
/** The `view-transition-class` the commit animation gives its elements, so the timing rules below touch no other transition on the page. */
export declare const VIEW_TRANSITION_CLASS = "dnd";
/** Adds the presentation defaults to `doc` once; a no-op on a server. */
export declare function ensurePresentationStyle(doc?: Document | null): void;
//#endregion