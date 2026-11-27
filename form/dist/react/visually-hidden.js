//#region src/react/visually-hidden.ts
/** The classic visually-hidden style: 1px, clipped, no layout effect. */
const VISUALLY_HIDDEN = {
	position: "absolute",
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: "hidden",
	clip: "rect(0 0 0 0)",
	whiteSpace: "nowrap",
	border: 0
};
//#endregion
export { VISUALLY_HIDDEN };
