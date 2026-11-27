//#region src/core/layout.ts
/**
* The windows kit's chrome presets (`CHROMES[windowChrome]`): Kitora's neutral bar, macOS traffic lights, Windows 11 caption buttons,
* a Material top app bar, a GNOME header bar (centred title, a round close button), the classic Retro title bar (a navy band, bevelled
* buttons) and Terminal's one inverse line.
*/
const LAYOUT_WINDOW_CHROMES = [
	"neutral",
	"mac",
	"windows",
	"material",
	"gnome",
	"retro",
	"terminal"
];
/** Where a window's toolbar goes: a bar below the title bar, or inside the title bar (macOS's unified toolbar). The windows kit's `ChromeOptions.toolbar`. */
const LAYOUT_TOOLBAR_PLACEMENTS = ["below-title", "in-title"];
/** The shell's header: beside the sidebar (`content`) or across the full width above it (`full`). The shell's `headerPlacement`. */
const LAYOUT_HEADER_PLACEMENTS = ["content", "full"];
/** The sidebar panel: opaque, or translucent so what is behind it shows through blurred (a macOS source list). The sidebar kit's `surface`. */
const LAYOUT_SIDEBAR_SURFACES = ["solid", "translucent"];
/** How the active sidebar row is marked: a tinted fill with a full-height accent bar (`bar`), the fill alone (`fill`, a macOS source list), or a neutral fill with a short accent pill (`pill`, a Windows 11 navigation pane). The sidebar kit's `activeRow`. */
const LAYOUT_ACTIVE_ROWS = [
	"bar",
	"fill",
	"pill"
];
/** What runs along a desktop's bottom edge: nothing (`none`), the windows kit's `DesktopDock` (`dock`, macOS) or its `Taskbar` (`taskbar`, Windows 11). The host renders the one named inside or below its `Desktop`. */
const LAYOUT_APP_SWITCHERS = [
	"none",
	"dock",
	"taskbar"
];
/** How the app's navigation is drawn: the full sidebar, or an icon rail (Material's navigation rail; the sidebar kit's collapsed rail, its labels in tooltips). */
const LAYOUT_NAVIGATIONS = ["sidebar", "rail"];
/** A status line along the bottom of the app (the shell's `ShellStatusBar` as its footer): none, or one line (a Retro status bar, Terminal's status line). */
const LAYOUT_STATUS_BARS = ["none", "line"];
/** Where the app header's title sits: at the start, or centred (a GNOME header bar). */
const LAYOUT_HEADER_TITLES = ["start", "center"];
/** Today's layout: the neutral chrome, a toolbar below the title, the header beside an opaque sidebar, no dock or taskbar. */
const KITORA_LAYOUT = {
	id: "kitora",
	label: "Kitora",
	windowChrome: "neutral",
	toolbar: "below-title",
	headerPlacement: "content",
	sidebarSurface: "solid",
	activeRow: "bar",
	appSwitcher: "none",
	navigation: "sidebar",
	statusBar: "none",
	headerTitle: "start"
};
/** macOS: traffic lights, the toolbar merged into the title bar, a translucent source-list sidebar, a dock. */
const MACOS_LAYOUT = {
	id: "macos-titlebar",
	label: "macOS",
	windowChrome: "mac",
	toolbar: "in-title",
	headerPlacement: "content",
	sidebarSurface: "translucent",
	activeRow: "fill",
	appSwitcher: "dock",
	navigation: "sidebar",
	statusBar: "none",
	headerTitle: "start"
};
/** Windows 11: caption buttons on the right, a command bar below the title, the header across a navigation pane whose active row has a short accent pill, a taskbar. */
const WINDOWS_LAYOUT = {
	id: "windows-titlebar",
	label: "Windows 11",
	windowChrome: "windows",
	toolbar: "below-title",
	headerPlacement: "full",
	sidebarSurface: "solid",
	activeRow: "pill",
	appSwitcher: "taskbar",
	navigation: "sidebar",
	statusBar: "none",
	headerTitle: "start"
};
/** Material 3: a top app bar across the full width, a navigation rail whose active item is filled, no dock or taskbar. */
const MATERIAL_LAYOUT = {
	id: "material-appbar",
	label: "Material 3",
	windowChrome: "material",
	toolbar: "below-title",
	headerPlacement: "full",
	sidebarSurface: "solid",
	activeRow: "fill",
	appSwitcher: "none",
	navigation: "rail",
	statusBar: "none",
	headerTitle: "start"
};
/** GNOME (libadwaita): a header bar holding the toolbar with the title centred, a sidebar beside it whose active row is filled. */
const GNOME_LAYOUT = {
	id: "gnome-headerbar",
	label: "GNOME",
	windowChrome: "gnome",
	toolbar: "in-title",
	headerPlacement: "content",
	sidebarSurface: "solid",
	activeRow: "fill",
	appSwitcher: "none",
	navigation: "sidebar",
	statusBar: "none",
	headerTitle: "center"
};
/** Retro (Windows 95): the classic navy title bar, a toolbar below it, a status bar along the bottom, a taskbar. */
const RETRO_LAYOUT = {
	id: "retro-titlebar",
	label: "Retro",
	windowChrome: "retro",
	toolbar: "below-title",
	headerPlacement: "full",
	sidebarSurface: "solid",
	activeRow: "fill",
	appSwitcher: "taskbar",
	navigation: "sidebar",
	statusBar: "line",
	headerTitle: "start"
};
/** Terminal: one inverse line for a title bar, the header across the full width, a status line, no dock or taskbar. */
const TERMINAL_LAYOUT = {
	id: "terminal-statusline",
	label: "Terminal",
	windowChrome: "terminal",
	toolbar: "below-title",
	headerPlacement: "full",
	sidebarSurface: "solid",
	activeRow: "bar",
	appSwitcher: "none",
	navigation: "sidebar",
	statusBar: "line",
	headerTitle: "start"
};
/** Every built-in preset; `kitora` first. */
const LAYOUT_PRESETS = [
	KITORA_LAYOUT,
	MACOS_LAYOUT,
	WINDOWS_LAYOUT,
	MATERIAL_LAYOUT,
	GNOME_LAYOUT,
	RETRO_LAYOUT,
	TERMINAL_LAYOUT
];
/** The ids a language's `layout` may name. */
const LAYOUT_PRESET_IDS = LAYOUT_PRESETS.map((preset) => preset.id);
/** A preset by id; `kitora` for no id or one that is not built in. */
function layoutPreset(id) {
	return LAYOUT_PRESETS.find((preset) => preset.id === id) ?? KITORA_LAYOUT;
}
/** The preset a language asks for (its `layout`), or `kitora` when it names none. */
function layoutFor(language) {
	return layoutPreset(language.layout);
}
//#endregion
export { GNOME_LAYOUT, KITORA_LAYOUT, LAYOUT_ACTIVE_ROWS, LAYOUT_APP_SWITCHERS, LAYOUT_HEADER_PLACEMENTS, LAYOUT_HEADER_TITLES, LAYOUT_NAVIGATIONS, LAYOUT_PRESETS, LAYOUT_PRESET_IDS, LAYOUT_SIDEBAR_SURFACES, LAYOUT_STATUS_BARS, LAYOUT_TOOLBAR_PLACEMENTS, LAYOUT_WINDOW_CHROMES, MACOS_LAYOUT, MATERIAL_LAYOUT, RETRO_LAYOUT, TERMINAL_LAYOUT, WINDOWS_LAYOUT, layoutFor, layoutPreset };
