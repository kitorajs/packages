//#region src/react/messages.ts
/** Readable names of the built-in snap zones, for the flyout's buttons (W36). Unknown ids fall back to the id. */
const ZONE_NAMES = {
	left: "left half",
	right: "right half",
	top: "top half",
	bottom: "bottom half",
	"top-left": "top-left quarter",
	"top-right": "top-right quarter",
	"bottom-left": "bottom-left quarter",
	"bottom-right": "bottom-right quarter",
	"left-third": "left third",
	"center-third": "centre third",
	"right-third": "right third",
	"left-two-thirds": "left two thirds",
	"right-two-thirds": "right two thirds"
};
/** The English defaults. */
const DEFAULT_WINDOW_MESSAGES = {
	minimize: (title) => `Minimise ${title}`,
	maximize: (title) => `Maximise ${title}`,
	restore: (title) => `Restore ${title}`,
	close: (title) => `Close ${title}`,
	fullscreen: (title) => `Full screen ${title}`,
	systemMenu: (title) => `${title} window menu`,
	move: "Move",
	size: "Size",
	alwaysOnTop: "Always on top",
	snapLayouts: (title) => `Snap layouts for ${title}`,
	snapZone: (zone) => `Snap to the ${ZONE_NAMES[zone] ?? zone}`,
	taskbar: "Open windows",
	dock: "Dock",
	windowList: "Window",
	cascade: "Cascade windows",
	tileGrid: "Tile windows",
	tileColumns: "Side by side",
	showDesktop: "Show desktop",
	minimized: "minimised"
};
//#endregion
export { DEFAULT_WINDOW_MESSAGES };
