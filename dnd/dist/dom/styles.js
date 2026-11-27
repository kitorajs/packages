import { DRAGGABLE_ATTR, hasDom } from "./env.js";
//#region src/dom/styles.ts
/** Marks the preview wrapper; its value is the content kind (`clone` | `custom`). Declared here so the stylesheet and `preview.ts` share it. */
const PREVIEW_ATTR = "data-dnd-preview";
/** Set on the root element while a press or drag is live (`pending` | `dragging`). */
const ROOT_STATE_ATTR = "data-dnd-active";
/** Set on the source element while it is pressed or dragged: `pending` | `dragging`. */
const SOURCE_STATE_ATTR = "data-dnd-source";
/** Set on a touch source during the long-press hold (D11): style it to show the hold is registering. */
const PRESSING_ATTR = "data-dnd-pressing";
/** Set on the target element the drag is over; its value is the drop position. */
const OVER_ATTR = "data-dnd-over";
const STYLE_ID = "dnd-kit-base-style";
const BASE_CSS = `
[${ROOT_STATE_ATTR}="dragging"] iframe { pointer-events: none; }
[${DRAGGABLE_ATTR}] { -webkit-touch-callout: none; -webkit-user-drag: none; }
`;
/** Adds the base rules to `doc` once; a no-op on a server. */
function ensureBaseStyle(doc = hasDom() ? document : null) {
	if (!doc || doc.getElementById(STYLE_ID)) return;
	const style = doc.createElement("style");
	style.id = STYLE_ID;
	style.textContent = BASE_CSS;
	doc.head.append(style);
}
/** Set on the source while a clone preview stands in for it (D22): it stays in the list as the placeholder. Value: the feedback mode. */
const PLACEHOLDER_ATTR = "data-dnd-placeholder";
/** `PLACEHOLDER_ATTR`'s value while a clone drag is over another list (D38): the placeholder is hidden so its list can close up. */
const PLACEHOLDER_AWAY = "away";
/** Set on items that are shifting to make room (D71); the presentation style gives them a `translate` transition. */
const SHIFTING_ATTR = "data-dnd-shifting";
/** Set on an item for a moment after it lands (D74): `motion` animates a highlight, `static` shows it without motion. */
const LANDED_ATTR = "data-dnd-landed";
/** Marks the drop indicator element; its `data-position` is the drop position. */
const INDICATOR_ATTR = "data-dnd-indicator";
/** The `view-transition-class` the commit animation gives its elements, so the timing rules below touch no other transition on the page. */
const VIEW_TRANSITION_CLASS = "dnd";
/** The stacked preview's count badge (D96), kept readable under forced colours. */
const STACK_BADGE_SELECTOR = "data-dnd-count";
const PRESENTATION_STYLE_ID = "dnd-kit-presentation-style";
/**
* The presentation defaults, injected by `attachPresentation`. Every
* colour and timing is a custom property with a fallback (D73), reduced motion
* removes every transition and animation (D77), and the indicator keeps a
* system colour under forced colours. Under `forced-colors: active`
* (D114) every drag cue that was a background or a shadow becomes a system
* colour outline: the preview (CanvasText), the placeholder (dashed GrayText),
* the target under the drag and the landing flash (Highlight), the count badge.
*/
const PRESENTATION_CSS = `
[${SHIFTING_ATTR}] { transition: translate var(--dnd-duration, 200ms) var(--dnd-easing, cubic-bezier(0.2, 0.8, 0.2, 1)); }
[${PLACEHOLDER_ATTR}="clone"] { opacity: var(--dnd-placeholder-opacity, 0.35); }
[${PLACEHOLDER_ATTR}="${PLACEHOLDER_AWAY}"] { opacity: 0; }
[${PREVIEW_ATTR}="clone"] > * { box-shadow: var(--dnd-preview-shadow, 0 6px 16px rgb(0 0 0 / 0.16)); }
[${LANDED_ATTR}="motion"] { animation: dnd-landed var(--dnd-flash-duration, 700ms) ease-out; }
[${LANDED_ATTR}="static"] { outline: 2px solid var(--dnd-flash-color, Highlight); outline-offset: 1px; }
@keyframes dnd-landed {
  from { outline: 2px solid var(--dnd-flash-color, Highlight); outline-offset: 1px; }
  to { outline: 2px solid transparent; outline-offset: 1px; }
}
[${INDICATOR_ATTR}] { background: var(--dnd-indicator-color, Highlight); border-radius: 2px; }
[${INDICATOR_ATTR}][data-position="inside"] { background: color-mix(in srgb, var(--dnd-indicator-color, Highlight) 12%, transparent); outline: 2px solid var(--dnd-indicator-color, Highlight); outline-offset: -2px; }
::view-transition-group(*.dnd) { animation-duration: var(--dnd-duration, 200ms); animation-timing-function: var(--dnd-easing, cubic-bezier(0.2, 0.8, 0.2, 1)); }
@media (prefers-reduced-motion: reduce) {
  [${SHIFTING_ATTR}] { transition: none; }
  [${LANDED_ATTR}="motion"] { animation: none; outline: 2px solid var(--dnd-flash-color, Highlight); outline-offset: 1px; }
}
@media (forced-colors: active) {
  [${INDICATOR_ATTR}] { background: Highlight; forced-color-adjust: none; }
  [${INDICATOR_ATTR}][data-position="inside"] { background: transparent; outline: 2px solid Highlight; }
  [${PREVIEW_ATTR}] > * { outline: 2px solid CanvasText; outline-offset: -1px; }
  [${PLACEHOLDER_ATTR}="clone"] { outline: 2px dashed GrayText; outline-offset: -2px; }
  [${OVER_ATTR}] { outline: 2px solid Highlight; outline-offset: -2px; }
  [${LANDED_ATTR}] { outline: 2px solid Highlight; outline-offset: 1px; }
  [${STACK_BADGE_SELECTOR}] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
}
`;
/** Adds the presentation defaults to `doc` once; a no-op on a server. */
function ensurePresentationStyle(doc = hasDom() ? document : null) {
	if (!doc || doc.getElementById(PRESENTATION_STYLE_ID)) return;
	const style = doc.createElement("style");
	style.id = PRESENTATION_STYLE_ID;
	style.textContent = PRESENTATION_CSS;
	doc.head.append(style);
}
//#endregion
export { INDICATOR_ATTR, LANDED_ATTR, OVER_ATTR, PLACEHOLDER_ATTR, PLACEHOLDER_AWAY, PRESSING_ATTR, PREVIEW_ATTR, ROOT_STATE_ATTR, SHIFTING_ATTR, SOURCE_STATE_ATTR, VIEW_TRANSITION_CLASS, ensureBaseStyle, ensurePresentationStyle };
