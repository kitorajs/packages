//#region src/core/vocabulary.d.ts
/** How the panel is drawn: flush to the edge, floating (inset, rounded, shadow) or inset (content card on the sidebar background). */
export declare const SIDEBAR_SHAPES: readonly ["sidebar", "floating", "inset"];
/** How the panel is drawn; one of `SIDEBAR_SHAPES`. */
export type SidebarShape = (typeof SIDEBAR_SHAPES)[number];
/** The panel's surface: opaque, or translucent so what is behind the layout shows through blurred (a macOS source list). */
export declare const SIDEBAR_SURFACES: readonly ["solid", "translucent"];
/** The panel's surface; one of `SIDEBAR_SURFACES`. */
export type SidebarSurface = (typeof SIDEBAR_SURFACES)[number];
/** How the active row is marked: an accent-tinted fill with a full-height accent bar (`bar`, the default), the fill alone (`fill`, a macOS source list), or a neutral fill with a short accent pill (`pill`, a Windows 11 navigation pane). */
export declare const ACTIVE_ROW_STYLES: readonly ["bar", "fill", "pill"];
/** How the active row is marked; one of `ACTIVE_ROW_STYLES`. */
export type ActiveRowStyle = (typeof ACTIVE_ROW_STYLES)[number];
/** What "collapsed" means: an icon rail, a mini rail with tiny labels, hidden off canvas, or never collapsing. */
export declare const COLLAPSE_MODES: readonly ["rail", "rail-labels", "offcanvas", "none"];
/** What "collapsed" means; one of `COLLAPSE_MODES`. */
export type CollapseMode = (typeof COLLAPSE_MODES)[number];
/** How an open panel meets the content: the content reflows (push) or is covered (overlay). */
export declare const PRESENTATIONS: readonly ["push", "overlay"];
/** How an open panel meets the content; one of `PRESENTATIONS`. */
export type Presentation = (typeof PRESENTATIONS)[number];
/** Which edge, logically: `left` sits on the right edge under RTL. */
export declare const SIDEBAR_SIDES: readonly ["left", "right"];
/** Which logical edge the sidebar sits on; one of `SIDEBAR_SIDES`. */
export type SidebarSide = (typeof SIDEBAR_SIDES)[number];
/** Responsive bands: a sheet on phones, the rail on tablets, the panel on desktops. */
export declare const BANDS: readonly ["phone", "tablet", "desktop"];
/** A responsive band (phone, tablet, desktop); one of `BANDS`. */
export type Band = (typeof BANDS)[number];
/** Row density: compact power-user rows (28 px), comfortable (32 px), touch (44 px targets). */
export declare const DENSITIES: readonly ["compact", "comfortable", "touch"];
/** Row density; one of `DENSITIES`. */
export type Density = (typeof DENSITIES)[number];
/** A person's presence, for DM rows and avatars. */
export declare const PRESENCES: readonly ["online", "away", "busy", "offline"];
/** A person's presence; one of `PRESENCES`. */
export type Presence = (typeof PRESENCES)[number];
/** Status dot tones. */
export declare const DOT_TONES: readonly ["neutral", "info", "success", "warning", "danger"];
/** A status dot tone; one of `DOT_TONES`. */
export type DotTone = (typeof DOT_TONES)[number];
/** How an item's href matches the current location. */
export declare const MATCH_MODES: readonly ["exact", "prefix", "pattern"];
/** How an item's href matches the current location; one of `MATCH_MODES`. */
export type MatchMode = (typeof MATCH_MODES)[number];
/** A section's data state (S71, S73): its items, skeleton rows while loading, an error row with Retry. */
export declare const SECTION_STATUSES: readonly ["ready", "loading", "error"];
/** A section's data state; one of `SECTION_STATUSES`. */
export type SectionStatus = (typeof SECTION_STATUSES)[number];
/** How a section orders its top-level items (S69): as the data has them (drag order), by label, or most recently visited first. */
export declare const SECTION_SORTS: readonly ["custom", "alphabetical", "recent"];
/** How a section orders its top-level items; one of `SECTION_SORTS`. */
export type SectionSort = (typeof SECTION_SORTS)[number];
/** Where a move lands relative to its target (the dnd kit's positions). */
export declare const DROP_POSITIONS: readonly ["before", "after", "inside"];
/** Where a move lands relative to its target; one of `DROP_POSITIONS`. */
export type DropPosition = (typeof DROP_POSITIONS)[number];
/** True when `value` is one of `set`; narrows untrusted input without a cast. */
export declare function isMember<const S extends readonly string[]>(set: S, value: unknown): value is S[number];
//#endregion