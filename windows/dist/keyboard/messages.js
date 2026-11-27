//#region src/keyboard/messages.ts
/** Readable names of the built-in snap zones the plugin snaps into. Unknown ids fall back to the id. */
const ZONE_NAMES = {
	left: "left half",
	right: "right half",
	top: "top half",
	bottom: "bottom half",
	"top-left": "top-left quarter",
	"top-right": "top-right quarter",
	"bottom-left": "bottom-left quarter",
	"bottom-right": "bottom-right quarter"
};
const zoneName = (zone) => ZONE_NAMES[zone] ?? zone;
/** The English defaults. */
const DEFAULT_WINDOWS_KEYBOARD_MESSAGES = {
	category: "Window",
	commandMove: "Move window with the keyboard",
	commandResize: "Resize window with the keyboard",
	commandSnap: (zone) => `Snap window to the ${zoneName(zone)}`,
	commandMaximize: "Maximise window",
	commandMinimize: "Minimise window",
	commandRestore: "Restore window",
	commandRestoreOrMinimize: "Restore or minimise window",
	commandToggleMaximize: "Maximise or restore window",
	commandClose: "Close window",
	commandCycle: "Next window",
	commandCyclePrevious: "Previous window",
	commandFocusTaskbar: "Focus the taskbar",
	commandSystemMenu: "Open the window menu",
	commandShowDesktop: "Show desktop",
	commandCascade: "Cascade windows",
	commandTile: "Tile windows",
	snapped: (title, zone) => `${title} snapped to the ${zoneName(zone)}`,
	maximized: (title) => `${title} maximised`,
	minimized: (title) => `${title} minimised`,
	restored: (title) => `${title} restored`,
	closed: (title) => `${title} closed`,
	moveMode: (title) => `Moving ${title}: arrow keys move, Shift moves further, Enter keeps, Escape cancels`,
	sizeMode: (title) => `Resizing ${title}: arrow keys resize, Shift resizes further, Enter keeps, Escape cancels`,
	moved: (title) => `${title} moved`,
	resized: (title) => `${title} resized`,
	modeCancelled: (title) => `${title} put back`,
	cycled: (title, position, count) => `${title}, ${position} of ${count}`
};
//#endregion
export { DEFAULT_WINDOWS_KEYBOARD_MESSAGES };
