//#region src/core/vocabulary.ts
/** How the panel is drawn: flush to the edge, floating (inset, rounded, shadow) or inset (content card on the sidebar background). */
const SIDEBAR_SHAPES = [
	"sidebar",
	"floating",
	"inset"
];
/** The panel's surface: opaque, or translucent so what is behind the layout shows through blurred (a macOS source list). */
const SIDEBAR_SURFACES = ["solid", "translucent"];
/** How the active row is marked: an accent-tinted fill with a full-height accent bar (`bar`, the default), the fill alone (`fill`, a macOS source list), or a neutral fill with a short accent pill (`pill`, a Windows 11 navigation pane). */
const ACTIVE_ROW_STYLES = [
	"bar",
	"fill",
	"pill"
];
/** What "collapsed" means: an icon rail, a mini rail with tiny labels, hidden off canvas, or never collapsing. */
const COLLAPSE_MODES = [
	"rail",
	"rail-labels",
	"offcanvas",
	"none"
];
/** How an open panel meets the content: the content reflows (push) or is covered (overlay). */
const PRESENTATIONS = ["push", "overlay"];
/** Which edge, logically: `left` sits on the right edge under RTL. */
const SIDEBAR_SIDES = ["left", "right"];
/** Responsive bands: a sheet on phones, the rail on tablets, the panel on desktops. */
const BANDS = [
	"phone",
	"tablet",
	"desktop"
];
/** Row density: compact power-user rows (28 px), comfortable (32 px), touch (44 px targets). */
const DENSITIES = [
	"compact",
	"comfortable",
	"touch"
];
/** A person's presence, for DM rows and avatars. */
const PRESENCES = [
	"online",
	"away",
	"busy",
	"offline"
];
/** Status dot tones. */
const DOT_TONES = [
	"neutral",
	"info",
	"success",
	"warning",
	"danger"
];
/** How an item's href matches the current location. */
const MATCH_MODES = [
	"exact",
	"prefix",
	"pattern"
];
/** A section's data state (S71, S73): its items, skeleton rows while loading, an error row with Retry. */
const SECTION_STATUSES = [
	"ready",
	"loading",
	"error"
];
/** How a section orders its top-level items (S69): as the data has them (drag order), by label, or most recently visited first. */
const SECTION_SORTS = [
	"custom",
	"alphabetical",
	"recent"
];
/** Where a move lands relative to its target (the dnd kit's positions). */
const DROP_POSITIONS = [
	"before",
	"after",
	"inside"
];
/** True when `value` is one of `set`; narrows untrusted input without a cast. */
function isMember(set, value) {
	return typeof value === "string" && set.some((member) => member === value);
}
//#endregion
export { ACTIVE_ROW_STYLES, BANDS, COLLAPSE_MODES, DENSITIES, DOT_TONES, DROP_POSITIONS, MATCH_MODES, PRESENCES, PRESENTATIONS, SECTION_SORTS, SECTION_STATUSES, SIDEBAR_SHAPES, SIDEBAR_SIDES, SIDEBAR_SURFACES, isMember };
