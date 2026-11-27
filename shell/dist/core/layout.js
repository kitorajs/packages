//#region src/core/layout.ts
/** Responsive bands, the sidebar kit's set: a sheet on phones, the rail on tablets, the panel on desktops. */
const SHELL_BANDS = [
	"phone",
	"tablet",
	"desktop"
];
/**
* The layout presets:
* - `sidebar`: one sidebar beside the content (Linear, Vercel).
* - `double`: an app or workspace rail outside the sidebar (Slack, Discord, VS Code).
* - `top-nav`: no sidebar on desktops, the nav runs across the header (GitHub, Stripe docs).
* The settings preset is `SettingsLayout`, a section nav inside the content of any of these.
*/
const SHELL_LAYOUTS = [
	"sidebar",
	"double",
	"top-nav"
];
/** Where the header sits: beside the sidebar (`content`, the default) or across the full width above it (`full`). */
const HEADER_PLACEMENTS = ["content", "full"];
/** How the inspector is drawn: a resizable pane beside the content, or a sheet over it. */
const INSPECTOR_MODES = ["split", "sheet"];
/** The regions for `input`; pure. */
function resolveRegions({ layout, band, headerPlacement, hasRail, hasInspector, hasBottomNav = false }) {
	const desktop = band === "desktop";
	const topNav = layout === "top-nav";
	return {
		sidebar: !topNav,
		rail: layout === "double" && hasRail && desktop,
		topNav: topNav && desktop,
		menuButton: !topNav || !desktop,
		drawer: topNav && !desktop,
		fullHeader: topNav || headerPlacement === "full",
		inspector: hasInspector ? desktop ? "split" : "sheet" : null,
		bottomNav: hasBottomNav && band === "phone"
	};
}
/** Inspector width bounds and default, px. 280 fits a property list; 640 stops it eating the page. */
const INSPECTOR_MIN_PX = 240;
/** The widest the inspector can be, px. */
const INSPECTOR_MAX_PX = 640;
/** The inspector's width before the user resizes it, px. */
const INSPECTOR_DEFAULT_PX = 320;
/** `px` rounded and clamped to the inspector bounds (a stored width from a wider monitor, a NaN from bad storage). */
function clampInspectorWidth(px, min = 240, max = 640) {
	if (!Number.isFinite(px)) return 320;
	return Math.round(Math.min(max, Math.max(min, px)));
}
//#endregion
export { HEADER_PLACEMENTS, INSPECTOR_DEFAULT_PX, INSPECTOR_MAX_PX, INSPECTOR_MIN_PX, INSPECTOR_MODES, SHELL_BANDS, SHELL_LAYOUTS, clampInspectorWidth, resolveRegions };
