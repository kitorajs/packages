//#region src/core/model.ts
/** The closed set of presence states the UI draws a dot for. */
const PRESENCE = [
	"online",
	"away",
	"dnd",
	"offline"
];
/** The kinds of conversation; `dm` channels hide the `#` and show the other person. */
const CHANNEL_KINDS = [
	"channel",
	"private",
	"dm"
];
//#endregion
export { CHANNEL_KINDS, PRESENCE };
